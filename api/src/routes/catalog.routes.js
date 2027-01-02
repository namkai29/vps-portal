'use strict';
// Danh muc cong khai: KHONG qua authMw. Khach chua dang nhap van phai xem duoc bang gia.
const express = require('express');
const c = require('../controllers/catalog.controller');

const r = express.Router();
r.get('/groups', c.dsNhom);
r.get('/regions', c.dsVung);
r.get('/plans', c.dsGoi);
r.get('/os', c.dsOs);

module.exports = r;
