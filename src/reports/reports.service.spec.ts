import { Test, TestingModule } from '@nestjs/testing';
import { ReportsService } from './reports.service';
import { TenantAssetFetcherService } from './tenant-asset-fetcher.service';

describe('ReportsService', () => {
  let service: ReportsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ReportsService, TenantAssetFetcherService],
    }).compile();

    service = module.get<ReportsService>(ReportsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
