'use strict';
// Dinh tuyen xac thuc: URL nao goi controller nao. Khong co logic o day.
const express = require('express');
const c = require('../controllers/auth.controller');

const r = express.Router();
r.post('/register', c.register);
r.post('/login', c.login);

module.exports = r;
