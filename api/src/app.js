'use strict';
const express = require('express');
const { khongTimThay, batLoi } = require('./middlewares/error.mw');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '100kb' }));

// Kiem suc khoe: '/healthz' cho nginx va Docker, '/api/healthz' cho giao dien goi qua rewrites.
app.get(['/healthz', '/api/healthz'], (req, res) => res.json({ ok: true }));

app.use('/api/auth', require('./routes/auth.routes'));

app.use(khongTimThay);
app.use(batLoi);

module.exports = app;
