'use strict';
// Dinh tuyen xac thuc: URL nao goi controller nao. Khong co logic o day.
const express = require('express');
const c = require('../controllers/auth.controller');
const authMw = require('../middlewares/auth.mw');
const rateLimitMw = require('../middlewares/rateLimit.mw');

// Dang nhap: 10 luot/phut cho mot IP — du cho nguoi go nham vai lan, chan duoc may do
// mat khau. Dang ky: 5 luot/gio — chan nguoi tao hang loat tai khoan rac.
const chanDangNhap = rateLimitMw({ soLuot: 10, trongMs: 60 * 1000 });
const chanDangKy = rateLimitMw({ soLuot: 5, trongMs: 60 * 60 * 1000 });

const r = express.Router();
r.post('/register', chanDangKy, c.register);
r.post('/login', chanDangNhap, c.login);
// Hai duong duoi KHONG qua authMw: access token luc nay thuong da het han, chinh refresh
// token la thu de xac minh danh tinh.
r.post('/refresh', c.refresh);
r.post('/logout', c.logout);
r.post('/change-password', authMw, c.changePassword);
r.get('/me', authMw, c.me);

module.exports = r;
