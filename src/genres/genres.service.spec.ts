import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';

import { GenresService } from './genres.service';
import { PrismaService } from '../prisma/prisma.service';

describe('GenresService', () => {
  let service: GenresService;

  const mockPrismaService = {
    genre: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GenresService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<GenresService>(GenresService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: Service creation
  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // Test 2: Retrieve all genres
  it('should return all genres', async () => {
    const genres = [
      {
        id: 'genre-1',
        name: 'Technology',
        description: 'Technology books',
      },
      {
        id: 'genre-2',
        name: 'Science',
        description: 'Science books',
      },
    ];

    mockPrismaService.genre.findMany.mockResolvedValue(genres);

    const result = await service.findAll();

    expect(result).toEqual(genres);

    expect(mockPrismaService.genre.findMany).toHaveBeenCalledWith({
      include: {
        _count: {
          select: {
            books: true,
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });
  });

  // Test 3: Retrieve one existing genre
  it('should return a genre when it exists', async () => {
    const genre = {
      id: 'genre-1',
      name: 'Technology',
      description: 'Technology books',
      books: [],
    };

    mockPrismaService.genre.findUnique.mockResolvedValue(genre);

    const result = await service.findOne('genre-1');

    expect(result).toEqual(genre);

    expect(mockPrismaService.genre.findUnique).toHaveBeenCalledWith({
      where: { id: 'genre-1' },
      include: {
        books: true,
      },
    });
  });

  // Test 4: Handle a genre that does not exist
  it('should throw NotFoundException when genre does not exist', async () => {
    mockPrismaService.genre.findUnique.mockResolvedValue(null);

    await expect(service.findOne('unknown-genre')).rejects.toThrow(
      NotFoundException,
    );

    expect(mockPrismaService.genre.findUnique).toHaveBeenCalledWith({
      where: { id: 'unknown-genre' },
      include: {
        books: true,
      },
    });
  });
});