'use strict';
// SQL thuan cho bang refresh_tokens. Chi luu BAM cua token, khong luu token goc.
const { chay } = require('../../db/mysql');

// Han dung DATE_ADD(NOW()) de han va luc kiem con han deu do bang DONG HO CUA MySQL:
// gio cua tien trinh Node khong con anh huong, khong the lech mui gio.
async function create({ userId, tokenHash, ttlDays, ip = null, userAgent = null }, conn) {
  const r = await chay(conn)(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at, ip, user_agent)
     VALUES (?,?, DATE_ADD(NOW(), INTERVAL ? DAY), ?,?)`,
    [userId, tokenHash, ttlDays, ip, userAgent && String(userAgent).slice(0, 255)]);
  return r.insertId;
}

module.exports = { create };
