'use strict';
const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const app = require('../src/app');

test('GET /healthz tra ve ok', async () => {
  const res = await request(app).get('/healthz');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
});

test('duong dan la tra ve 404 dang JSON', async () => {
  const res = await request(app).get('/khong-ton-tai');
  assert.equal(res.status, 404);
  assert.equal(res.body.error, 'khong tim thay');
});
