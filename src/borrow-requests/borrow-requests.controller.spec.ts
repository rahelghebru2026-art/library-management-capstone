import { Test, TestingModule } from '@nestjs/testing';
import { BorrowRequestsController } from './borrow-requests.controller';
import { BorrowRequestsService } from './borrow-requests.service';

describe('BorrowRequestsController', () => {
  let controller: BorrowRequestsController;

  const mockBorrowRequestsService = {
    createRequest: jest.fn(),
    getMyRequests: jest.fn(),
    getAllRequests: jest.fn(),
    approveRequest: jest.fn(),
    rejectRequest: jest.fn(),
    markAsBorrowed: jest.fn(),
    returnBook: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BorrowRequestsController],
      providers: [
        {
          provide: BorrowRequestsService,
          useValue: mockBorrowRequestsService,
        },
      ],
    }).compile();

    controller = module.get<BorrowRequestsController>(
      BorrowRequestsController,
    );
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});