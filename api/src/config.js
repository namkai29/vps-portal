'use strict';

function so(ten, mac) {
  const v = process.env[ten];
  return v === undefined || v === '' ? mac : Number(v);
}

function chu(ten, mac) {
  const v = process.env[ten];
  if ((v === undefined || v === '') && mac === undefined) {
    throw new Error(`Thieu bien moi truong ${ten}`);
  }
  return v === undefined || v === '' ? mac : v;
}

module.exports = {
  port: so('PORT', 4000),
  db: {
    host: chu('DB_HOST', '127.0.0.1'),
    port: so('DB_PORT', 3306),
    user: chu('DB_USER', 'root'),
    password: chu('DB_PASSWORD', ''),
    database: chu('DB_NAME', 'vps_portal'),
    // Ma hoa duong truyen toi MySQL. Khong kiem chung chi vi may chu CSDL nam cung
    // mot may, trong mang Docker rieng, khong di qua Internet.
    ssl: { rejectUnauthorized: false },
  },
  jwt: {
    secret: chu('JWT_SECRET', 'khoa_thu_chi_dung_khi_test'),
    accessTtl: chu('JWT_ACCESS_TTL', '15m'),
    refreshTtlDays: so('JWT_REFRESH_TTL_DAYS', 7),
  },
  billing: {
    invoiceDueDays: so('BILLING_INVOICE_DUE_DAYS', 5),
    renewBeforeDays: so('BILLING_RENEW_BEFORE_DAYS', 7),
    suspendAfterDays: so('BILLING_SUSPEND_AFTER_DAYS', 3),
    deleteWarnDays: so('BILLING_DELETE_WARN_DAYS', 15),
  },
};
