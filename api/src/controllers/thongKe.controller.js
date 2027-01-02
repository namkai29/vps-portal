'use strict';
// Khong co dau vao nen controller nay chi goi service roi tra JSON.
const thongKeService = require('../services/thongKe.service');

async function quanTriTongQuan(req, res, next) {
  try {
    res.json(await thongKeService.tongQuan());
  } catch (e) {
    next(e);
  }
}

module.exports = { quanTriTongQuan };
