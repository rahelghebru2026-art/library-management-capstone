import { Test, TestingModule } from '@nestjs/testing';
import {
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';

import { AuthService } from './auth.service';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let prisma: any;
  let jwtService: any;

  const mockUser = {
    id: 'user-1',
    name: 'Test User',
    email: 'test@example.com',
    password: 'hashed-password',
    role: 'PATRON',
    isActive: true,
    createdAt: new Date(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
      },
    };

    jwtService = {
      signAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: PrismaService,
          useValue: prisma,
        },
        {
          provide: JwtService,
          useValue: jwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // =====================================
  // USER REGISTRATION
  // =====================================

  describe('register', () => {
    const registerDto = {
      name: '  Test User  ',
      email: '  TEST@EXAMPLE.COM  ',
      password: 'StrongPassword123!',
    };

    it('should register a new user successfully', async () => {
      const createdUser = {
        id: 'user-1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'PATRON',
        createdAt: new Date(),
      };

      prisma.user.findUnique.mockResolvedValue(null);

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

      prisma.user.create.mockResolvedValue(createdUser);

      const result = await service.register(registerDto as any);

      expect(result).toEqual({
        message: 'Registration successful',
        user: createdUser,
      });

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });

      expect(bcrypt.hash).toHaveBeenCalledWith(
        'StrongPassword123!',
        12,
      );

      expect(prisma.user.create).toHaveBeenCalledWith({
        data: {
          name: 'Test User',
          email: 'test@example.com',
          password: 'hashed-password',
          role: 'PATRON',
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
        },
      });
    });

    it('should throw ConflictException when the email is already registered', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      await expect(
        service.register(registerDto as any),
      ).rejects.toThrow(ConflictException);

      expect(bcrypt.hash).not.toHaveBeenCalled();
      expect(prisma.user.create).not.toHaveBeenCalled();
    });

    it('should throw ConflictException when a duplicate email database error occurs', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

      const duplicateError =
        new Prisma.PrismaClientKnownRequestError(
          'Unique constraint failed',
          {
            code: 'P2002',
            clientVersion: '6.19.3',
          },
        );

      prisma.user.create.mockRejectedValue(duplicateError);

      await expect(
        service.register(registerDto as any),
      ).rejects.toThrow(ConflictException);
    });

    it('should rethrow unexpected database errors', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

      prisma.user.create.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(
        service.register(registerDto as any),
      ).rejects.toThrow('Database connection failed');
    });
  });

  // =====================================
  // USER LOGIN
  // =====================================

  describe('login', () => {
    const loginDto = {
      email: '  TEST@EXAMPLE.COM  ',
      password: 'StrongPassword123!',
    };

    it('should log in successfully with valid credentials', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      jwtService.signAsync.mockResolvedValue('mock-jwt-token');

      const result = await service.login(loginDto as any);

      expect(result).toEqual({
        message: 'Login successful',
        access_token: 'mock-jwt-token',
        user: {
          id: 'user-1',
          name: 'Test User',
          email: 'test@example.com',
          role: 'PATRON',
        },
      });

      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { email: 'test@example.com' },
      });

      expect(bcrypt.compare).toHaveBeenCalledWith(
        'StrongPassword123!',
        'hashed-password',
      );

      expect(jwtService.signAsync).toHaveBeenCalledWith({
        sub: 'user-1',
        email: 'test@example.com',
        role: 'PATRON',
      });
    });

    it('should throw UnauthorizedException when the user does not exist', async () => {
      prisma.user.findUnique.mockResolvedValue(null);

      await expect(
        service.login(loginDto as any),
      ).rejects.toThrow(UnauthorizedException);

      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException when the account is inactive', async () => {
      prisma.user.findUnique.mockResolvedValue({
        ...mockUser,
        isActive: false,
      });

      await expect(
        service.login(loginDto as any),
      ).rejects.toThrow(UnauthorizedException);

      expect(bcrypt.compare).not.toHaveBeenCalled();
      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException when the password is incorrect', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.login(loginDto as any),
      ).rejects.toThrow(UnauthorizedException);

      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });

    it('should not generate a JWT token when authentication fails', async () => {
      prisma.user.findUnique.mockResolvedValue(mockUser);

      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.login(loginDto as any),
      ).rejects.toThrow(UnauthorizedException);

      expect(jwtService.signAsync).not.toHaveBeenCalled();
    });
  });
});