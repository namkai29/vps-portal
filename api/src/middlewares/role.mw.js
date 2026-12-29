'use strict';
// Chan theo vai tro. Dat SAU authMw tren cung mot duong dan: roleMw('admin').
const { loi } = require('./error.mw');

module.exports = function roleMw(...vaiTro) {
  return function kiemVaiTro(req, res, next) {
    if (!req.user) return next(loi(401, 'Chua dang nhap'));
    if (!vaiTro.includes(req.user.role)) return next(loi(403, 'Khong du quyen'));
    next();
  };
};
