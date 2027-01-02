'use strict';
// Nghiep vu man Tong quan quan tri.
const thongKeModel = require('../models/thongKe.model');

/**
 * COUNT cua mysql2 ve dang so hoac chuoi tuy driver, nen ep Number mot lan o day
 * de giao dien khong phai doan kieu.
 */
async function tongQuan() {
  const d = await thongKeModel.demTongQuan();
  return {
    khachHang: Number(d.khachHang),
    vmDangChay: Number(d.vmDangChay),
    donChoXuLy: Number(d.donChoXuLy),
    hoaDonChuaTra: Number(d.hoaDonChuaTra),
  };
}

module.exports = { tongQuan };
