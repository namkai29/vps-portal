'use strict';
// Doc access token o header Authorization, gan req.user cho cac tang sau dung.
// Nem loi qua next() de error.mw tra JSON theo dung mot khuon voi ca he thong.
const jwt = require('jsonwebtoken');
const config = require('../config');
const { loi } = require('./error.mw');

module.exports = function authMw(req, res, next) {
  const m = /^Bearer (.+)$/.exec(req.get('authorization') ?? '');
  if (!m) return next(loi(401, 'Chua dang nhap'));
  try {
    const p = jwt.verify(m[1], config.jwt.secret);
    // Vai tro lay tu token, KHONG tin vai tro khach tu gui len.
    req.user = { id: Number(p.sub), role: p.role };
    next();
  } catch {
    next(loi(401, 'Phien da het han, hay dang nhap lai'));
  }
};
