import { Test, TestingModule } from '@nestjs/testing';
import { ReadingListController } from './reading-list.controller';

describe('ReadingListController', () => {
  let controller: ReadingListController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ReadingListController],
    }).compile();

    controller = module.get<ReadingListController>(ReadingListController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
