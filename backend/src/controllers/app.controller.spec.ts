import { Test, TestingModule } from '@nestjs/testing';
import { getModelToken } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from '../services/app.service';
import { Example } from '../models/example.schema';
import { ApiResponseWithCountDto } from '../dto/api-response-with-count.dto';

describe('AppController', () => {
  let appController: AppController;
  let appService: AppService;

  const mockModel = {
    find: jest.fn(),
    countDocuments: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        AppService,
        {
          provide: getModelToken(Example.name),
          useValue: mockModel,
        },
      ],
    }).compile();

    appController = app.get<AppController>(AppController);
    appService = app.get<AppService>(AppService);
  });

  describe('getResource', () => {
    it('should return resources with count', async () => {
      const mockData = [
        {
          _id: '1',
          name: 'Test',
          description: 'Test description',
          active: true,
        },
      ];
      const mockCount = 1;
      const expectedResponse: ApiResponseWithCountDto<Example[]> = {
        data: mockData as Example[],
        count: mockCount,
        message: `Resources retrieved successfully. Total records: ${mockCount}`,
        code: 200,
      };

      jest.spyOn(appService, 'getResource').mockResolvedValue(expectedResponse);

      const result = await appController.getResource();

      expect(result).toEqual(expectedResponse);
      expect(result.data).toHaveLength(1);
      expect(result.count).toBe(1);
      expect(result.code).toBe(200);
    });
  });
});
