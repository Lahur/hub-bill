// Per-tenant overrides of the bundled templates/images. The caller (spring-bill) keeps the files in
// object storage and sends a short-lived URL for each one it has in the request body's `assets`,
// e.g. `"assets": { "outgoingBill": "https://...r2.cloudflarestorage.com/...?X-Amz-Signature=..." }`.
// Any asset without a URL falls back to the bundled file under src/reports/templates.
export enum TenantAsset {
  OUTGOING_BILL = 'outgoingBill',
  OUTGOING_BILL_INFO = 'outgoingBillInfo',
  INGOING_BILL = 'ingoingBill',
  LOGO = 'logo',
  DEFAULT_SIGNATURE = 'defaultSignature',
  DEFAULT_SIGNATURE_WITH_STAMP = 'defaultSignatureWithStamp',
}

export type TenantAssetUrls = Partial<Record<TenantAsset, string>>;

// Tenant-customizable template files. A tenant's copy has {{{logoSrc}}} in place of the
// hardcoded logo.jpeg path. template_pos_transaction.html/template_bank_statement.html have no
// tenant-specific content; template_isplatnica.html/template_uplatnica.html only pull the
// default-signature(-with-stamp) images (see NEEDS_DEFAULT_SIGNATURE in reports.service.ts).
export const TENANT_TEMPLATE_ASSETS: Record<string, TenantAsset> = {
  'template_outgoing_bill.html': TenantAsset.OUTGOING_BILL,
  'template_outgoing_bill_info.html': TenantAsset.OUTGOING_BILL_INFO,
  'template_ingoing_bill.html': TenantAsset.INGOING_BILL,
};
