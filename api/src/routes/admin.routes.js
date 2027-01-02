'use strict';
// Khu quan tri. r.use(...) chan CA NHANH: them duong moi vao day la tu dong duoc bao ve,
// khong co chuyen quen gan middleware cho mot duong le.
const express = require('express');
const c = require('../controllers/catalog.controller');
const tk = require('../controllers/thongKe.controller');
const authMw = require('../middlewares/auth.mw');
const roleMw = require('../middlewares/role.mw');

const r = express.Router();
r.use(authMw, roleMw('admin'));

r.get('/tong-quan', tk.quanTriTongQuan);

r.get('/catalog', c.quanTriToanBo);
r.post('/groups', c.quanTriThemNhom);
r.patch('/groups/:id', c.quanTriSuaNhom);
r.patch('/groups/:id/active', c.quanTriBatTatNhom);
r.patch('/groups/:id/thu-tu', c.quanTriThuTuNhom);
r.delete('/groups/:id', c.quanTriXoaNhom);
r.post('/plans', c.quanTriThemGoi);
r.patch('/plans/:id', c.quanTriSuaGoi);
r.delete('/plans/:id', c.quanTriXoaGoi);
r.patch('/plans/:id/active', c.quanTriBatTatGoi);
r.patch('/regions/:id/active', c.quanTriBatTatVung);
r.patch('/os/:id/active', c.quanTriBatTatOs);

module.exports = r;
