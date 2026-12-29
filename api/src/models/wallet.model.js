'use strict';
// SQL thuan cho bang wallets.
const { chay } = require('../../db/mysql');

async function create({ userId }, conn) {
  const r = await chay(conn)('INSERT INTO wallets (user_id) VALUES (?)', [userId]);
  return r.insertId;
}

async function findByUser(userId, conn) {
  const rows = await chay(conn)(
    'SELECT id, balance, currency FROM wallets WHERE user_id = ? LIMIT 1', [userId]);
  return rows[0] ?? null;
}

module.exports = { create, findByUser };
