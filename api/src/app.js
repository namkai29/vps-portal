'use strict';
const express = require('express');
const { khongTimThay, batLoi } = require('./middlewares/error.mw');

const app = express();
app.disable('x-powered-by');
// Duong di cua mot yeu cau: khach -> nginx -> Next.js (rewrites) -> 'api'.
// nginx GHI DE X-Forwarded-For bang $remote_addr nen header chi co DUNG MOT dia chi: IP that
// cua khach. Next.js chuyen tiep nguyen header, khong them gi (da do thuc te truoc khi sua).
// Vi vay tin 1 chang la req.ip ra dung IP khach; ke go mat khau tu gui X-Forwarded-For gia
// cung vo ich vi nginx da ghi de. De 0 thi moi khach deu mang IP cua thung web => ca website
// dung chung mot so dem, mot nguoi go sai 10 lan la khoa dang nhap cua tat ca.
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

// Kiem suc khoe: '/healthz' cho nginx va Docker, '/api/healthz' cho giao dien goi qua rewrites.
app.get(['/healthz', '/api/healthz'], (req, res) => res.json({ ok: true }));

app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/catalog', require('./routes/catalog.routes'));
app.use('/api/admin', require('./routes/admin.routes'));

app.use(khongTimThay);
app.use(batLoi);

module.exports = app;
