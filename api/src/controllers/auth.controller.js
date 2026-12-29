'use strict';
// Kiem dau vao, goi service, tra JSON. Khong viet SQL, khong chua luat nghiep vu.
const authService = require('../services/auth.service');
const { loi } = require('../middlewares/error.mw');

const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RE_DIEN_THOAI = /^[0-9+][0-9 .-]{7,19}$/;

// Gioi han do dai bam theo chinh cot trong CSDL: chan o day thi khong de MySQL cat bot
// chuoi roi bao loi 500 kho hieu.
function kiemDangKy(b) {
  if (!b || typeof b !== 'object') return 'Du lieu khong hop le';
  if (typeof b.email !== 'string' || !RE_EMAIL.test(b.email) || b.email.length > 190)
    return 'Email khong hop le';
  if (typeof b.password !== 'string' || b.password.length < 8)
    return 'Mat khau phai tu 8 ky tu tro len';
  if (b.password.length > 72) return 'Mat khau toi da 72 ky tu';
  if (typeof b.fullName !== 'string' || b.fullName.trim().length < 2 ||
      b.fullName.trim().length > 150)
    return 'Ho ten phai tu 2 den 150 ky tu';
  if (b.phone != null && b.phone !== '' &&
      (typeof b.phone !== 'string' || !RE_DIEN_THOAI.test(b.phone.trim())))
    return 'So dien thoai khong hop le';
  return null;
}

async function register(req, res, next) {
  try {
    const sai = kiemDangKy(req.body);
    if (sai) throw loi(400, sai);
    const kq = await authService.register({
      email: req.body.email.trim().toLowerCase(),
      password: req.body.password,
      fullName: req.body.fullName.trim(),
      phone: req.body.phone ? req.body.phone.trim() : null,
    });
    res.status(201).json(kq);
  } catch (e) {
    next(e);
  }
}

async function login(req, res, next) {
  try {
    const b = req.body ?? {};
    if (typeof b.email !== 'string' || typeof b.password !== 'string')
      throw loi(400, 'Thieu email hoac mat khau');
    const kq = await authService.login({
      email: b.email.trim().toLowerCase(),
      password: b.password,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    res.json(kq);
  } catch (e) {
    next(e);
  }
}

module.exports = { register, login };
