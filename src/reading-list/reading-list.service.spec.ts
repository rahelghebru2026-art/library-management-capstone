import { Test, TestingModule } from '@nestjs/testing';
import { ReadingListService } from './reading-list.service';

describe('ReadingListService', () => {
  let service: ReadingListService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ReadingListService],
    }).compile();

    service = module.get<ReadingListService>(ReadingListService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
