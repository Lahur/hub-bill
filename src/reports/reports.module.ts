import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { TenantAssetFetcherService } from './tenant-asset-fetcher.service';

@Module({
  controllers: [ReportsController],
  providers: [ReportsService, TenantAssetFetcherService],
})
export class ReportsModule {}
