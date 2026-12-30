'use strict';
const express = require('express');
const { khongTimThay, batLoi } = require('./middlewares/error.mw');

const app = express();
app.disable('x-powered-by');
// Chua co nginx dung truoc 'api' => KHONG duoc tin header X-Forwarded-For: ke go mat khau
// chi can gui kem mot IP gia la qua mat duoc gioi han luot goi. Khi nao dung nginx (no GHI DE
// X-Forwarded-For bang IP that cua khach) thi doi lai thanh 1.
app.set('trust proxy', 0);
app.use(express.json({ limit: '100kb' }));

// Kiem suc khoe: '/healthz' cho nginx va Docker, '/api/healthz' cho giao dien goi qua rewrites.
app.get(['/healthz', '/api/healthz'], (req, res) => res.json({ ok: true }));

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/catalog', require('./routes/catalog.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

app.use(khongTimThay);
app.use(batLoi);

module.exports = app;
