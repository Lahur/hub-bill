import { Controller, Post, Body, Res, Headers } from '@nestjs/common';
import express from 'express';
import { ReportsService } from './reports.service';
import { PdfOutputService, OUTPUT_URL_HEADER } from './pdf-output.service';
import { BillReportDto } from './dto/bill-report.dto';
import { BillWithDetailsReportDto } from './dto/bill-with-details-report.dto';
import { IncomingInvoiceReportDto } from './dto/incoming-invoice-report.dto';
import { PosTransactionReportDto } from './dto/pos-transaction-report.dto';
import { DisbursementReportDto } from './dto/disbursement-report.dto';
import { DepositReportDto } from './dto/deposit-report.dto';
import { BankStatementReportDto } from './dto/bank-statement-report.dto';

/**
 * Every endpoint renders a PDF and either returns it in the response body, or - when the caller
 * sends an `X-Output-Url` header (a presigned S3 PUT URL) - uploads it there and answers 204.
 * The upload mode keeps responses tiny, which matters on AWS Lambda (6 MB response limit).
 */
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    private readonly pdfOutput: PdfOutputService,
  ) {}

  @Post('bill')
  async generateBill(
    @Body() dto: BillReportDto,
    @Headers(OUTPUT_URL_HEADER) outputUrl: string | undefined,
    @Res() res: express.Response,
  ) {
    const pdf = await this.reportsService.createBill(dto, dto.assets);
    await this.pdfOutput.send(res, pdf, 'bill.pdf', outputUrl);
  }

  @Post('bill-with-details')
  async generateBillWithDetails(
    @Body() dto: BillWithDetailsReportDto,
    @Headers(OUTPUT_URL_HEADER) outputUrl: string | undefined,
    @Res() res: express.Response,
  ) {
    const pdf = await this.reportsService.createDetailedBill(dto, dto.assets);
    await this.pdfOutput.send(res, pdf, 'bill-with-details.pdf', outputUrl);
  }

  @Post('incoming-invoice')
  async generateIncomingInvoice(
    @Body() dto: IncomingInvoiceReportDto,
    @Headers(OUTPUT_URL_HEADER) outputUrl: string | undefined,
    @Res() res: express.Response,
  ) {
    const pdf = await this.reportsService.createIngoingBill(dto, dto.assets);
    await this.pdfOutput.send(res, pdf, 'incoming-invoice.pdf', outputUrl);
  }

  @Post('pos-transaction')
  async generatePosTransaction(
    @Body() dto: PosTransactionReportDto,
    @Headers(OUTPUT_URL_HEADER) outputUrl: string | undefined,
    @Res() res: express.Response,
  ) {
    const pdf = await this.reportsService.createPosTransaction(dto);
    await this.pdfOutput.send(res, pdf, 'pos-transaction.pdf', outputUrl);
  }

  @Post('disbursement')
  async generateDisbursement(
    @Body() dto: DisbursementReportDto,
    @Headers(OUTPUT_URL_HEADER) outputUrl: string | undefined,
    @Res() res: express.Response,
  ) {
    const pdf = await this.reportsService.createDisbursement(dto, dto.assets);
    await this.pdfOutput.send(res, pdf, 'disbursement.pdf', outputUrl);
  }

  @Post('bank-statement')
  async generateBankStatement(
    @Body() dto: BankStatementReportDto,
    @Headers(OUTPUT_URL_HEADER) outputUrl: string | undefined,
    @Res() res: express.Response,
  ) {
    const pdf = await this.reportsService.createBankStatement(dto);
    await this.pdfOutput.send(res, pdf, 'bank-statement.pdf', outputUrl);
  }

  @Post('deposit')
  async generateDeposit(
    @Body() dto: DepositReportDto,
    @Headers(OUTPUT_URL_HEADER) outputUrl: string | undefined,
    @Res() res: express.Response,
  ) {
    const pdf = await this.reportsService.createDeposit(dto, dto.assets);
    await this.pdfOutput.send(res, pdf, 'deposit.pdf', outputUrl);
  }
}
