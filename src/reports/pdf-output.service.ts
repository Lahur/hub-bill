import { BadGatewayException, Injectable, Logger } from '@nestjs/common';
import express from 'express';

/** Header carrying a presigned PUT URL the rendered PDF should be uploaded to. */
export const OUTPUT_URL_HEADER = 'x-output-url';

const UPLOAD_TIMEOUT_MS = 30_000;

@Injectable()
export class PdfOutputService {
  private readonly logger = new Logger(PdfOutputService.name);

  /**
   * Without `outputUrl`, returns the PDF as the response body. With it, uploads the PDF there
   * (the URL must have been presigned for `Content-Type: application/pdf`) and answers 204.
   */
  async send(
    res: express.Response,
    pdf: Buffer,
    filename: string,
    outputUrl?: string,
  ): Promise<void> {
    if (!outputUrl) {
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="${filename}"`,
      });
      res.send(pdf);
      return;
    }

    await this.upload(outputUrl, pdf);
    res.status(204).end();
  }

  private async upload(url: string, pdf: Buffer): Promise<void> {
    const target = url.split('?')[0];
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/pdf' },
        body: new Uint8Array(pdf),
        signal: AbortSignal.timeout(UPLOAD_TIMEOUT_MS),
      });
    } catch (err) {
      throw new BadGatewayException(
        `Failed to upload PDF to ${target}: ${(err as Error).message}`,
      );
    }
    if (!response.ok) {
      throw new BadGatewayException(
        `Failed to upload PDF to ${target}: HTTP ${response.status} ${await response.text()}`,
      );
    }
    this.logger.log(`Uploaded PDF (${pdf.length} bytes) to ${target}`);
  }
}
