import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { TenantAssetFetcherService } from './tenant-asset-fetcher.service';
import { PdfOutputService } from './pdf-output.service';

@Module({
  controllers: [ReportsController],
  providers: [ReportsService, TenantAssetFetcherService, PdfOutputService],
})
export class ReportsModule {}
