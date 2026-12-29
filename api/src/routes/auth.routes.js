'use strict';
// Dinh tuyen xac thuc: URL nao goi controller nao. Khong co logic o day.
const express = require('express');
const c = require('../controllers/auth.controller');
const authMw = require('../middlewares/auth.mw');

const r = express.Router();
r.post('/register', c.register);
r.post('/login', c.login);
// Hai duong duoi KHONG qua authMw: access token luc nay thuong da het han, chinh refresh
// token la thu de xac minh danh tinh.
r.post('/refresh', c.refresh);
r.post('/logout', c.logout);
r.post('/change-password', authMw, c.changePassword);
r.get('/me', authMw, c.me);

module.exports = r;
