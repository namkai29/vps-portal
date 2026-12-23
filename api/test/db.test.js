'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { query, tx, dong } = require('../db/mysql');

test.after(async () => {
  await dong();
});

test('noi duoc toi MySQL va chay duoc cau truy van', async () => {
  const rows = await query('SELECT 1 AS mot');
  assert.equal(rows[0].mot, 1);
});

test('duong truyen toi MySQL duoc ma hoa TLS', async () => {
  const rows = await query("SHOW STATUS LIKE 'Ssl_cipher'");
  assert.ok(rows[0].Value, 'Ssl_cipher rong nghia la ket noi dang chay tran');
});

test('tien giu dang chuoi, khong ve so thuc', async () => {
  const rows = await query('SELECT CAST(? AS DECIMAL(14,2)) AS tien', ['12345678901.99']);
  assert.equal(typeof rows[0].tien, 'string');
  assert.equal(rows[0].tien, '12345678901.99');
});

test('tx() tra ve ket qua khi chay xuoi', async () => {
  const kq = await tx(async (conn) => {
    const [[r]] = await conn.query('SELECT 3 AS ba');
    return r.ba;
  });
  assert.equal(kq, 3);
});

test('tx() nem lai loi va tra ket noi ve pool', async () => {
  await assert.rejects(
    tx(async (conn) => {
      await conn.query('SELECT 1');
      throw new Error('co tinh loi');
    }),
    /co tinh loi/,
  );
  const rows = await query('SELECT 2 AS hai');
  assert.equal(rows[0].hai, 2);
});
