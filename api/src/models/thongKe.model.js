'use strict';
// SQL thuan cho man Tong quan. Chi dem, khong doc chi tiet ban ghi nao.
const { chay } = require('../../db/mysql');

/**
 * Bon so dem cua man Tong quan trong MOT luot goi CSDL.
 * Dem thang tren bang that: bang nao con rong thi ra 0, khong bia so.
 */
async function demTongQuan(conn) {
  const rows = await chay(conn)(
    `SELECT
       (SELECT COUNT(*) FROM users    WHERE role = 'customer')              AS khachHang,
       (SELECT COUNT(*) FROM vms      WHERE status = 'running')             AS vmDangChay,
       (SELECT COUNT(*) FROM orders   WHERE status = 'pending')             AS donChoXuLy,
       (SELECT COUNT(*) FROM invoices WHERE status IN ('unpaid','overdue')) AS hoaDonChuaTra`,
  );
  return rows[0];
}

module.exports = { demTongQuan };
