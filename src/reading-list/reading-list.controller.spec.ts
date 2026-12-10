import { Test, TestingModule } from '@nestjs/testing';
import { ReadingListController } from './reading-list.controller';
import { ReadingListService } from './reading-list.service';

describe('ReadingListController', () => {
  let controller: ReadingListController;

  const mockReadingListService = {
    addBook: jest.fn(),
    getMyReadingList: jest.fn(),
    removeBook: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReadingListController],
      providers: [
        {
          provide: ReadingListService,
          useValue: mockReadingListService,
        },
      ],
    }).compile();

    controller = module.get<ReadingListController>(
      ReadingListController,
    );
  });

  afterEach(() => jest.clearAllMocks());

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});