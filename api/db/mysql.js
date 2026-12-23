'use strict';
// Ket noi MySQL: pool, query(), tx(). Goi tu noi khac bang: require('../db/mysql')
const mysql = require('mysql2/promise');
const config = require('../src/config');

const pool = mysql.createPool({
  ...config.db,
  // Ma hoa duong truyen toi MySQL. Khong kiem chung chi vi may chu CSDL nam cung
  // mot may, trong mang Docker rieng, khong di qua Internet.
  ssl: { rejectUnauthorized: false },
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: false, // tien giu dang chuoi, tranh sai so dau phay dong
});

/** Chay mot cau truy van, tra ve mang ban ghi. */
async function query(sql, params = []) {
  const [rows] = await pool.execute(sql, params);
  return rows;
}

/** Chay nhieu cau trong MOT giao dich. Loi thi ROLLBACK roi nem lai. */
async function tx(viec) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const kq = await viec(conn);
    await conn.commit();
    return kq;
  } catch (e) {
    await conn.rollback();
    throw e;
  } finally {
    conn.release();
  }
}

/** Dong pool. Chi dung o cuoi bo kiem thu de tien trinh thoat duoc. */
async function dong() {
  await pool.end();
}

module.exports = { pool, query, tx, dong };
