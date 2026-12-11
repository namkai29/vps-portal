'use strict';

function khongTimThay(req, res) {
  res.status(404).json({ error: 'khong tim thay' });
}

function batLoi(err, req, res, next) {
  if (res.headersSent) return next(err);
  const status = Number(err.status) || 500;
  const body = { error: status === 500 ? 'loi may chu' : err.message };
  if (err.chiTiet) body.chiTiet = err.chiTiet;
  if (status === 500) console.error(err);
  res.status(status).json(body);
}

module.exports = { khongTimThay, batLoi };
