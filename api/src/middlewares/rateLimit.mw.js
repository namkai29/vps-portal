'use strict';
// Dem luot goi theo IP, giu trong bo nho cua chinh tien trinh api.
// Du cho do an vi he thong chi chay MOT thung `api`; neu sau nay chay nhieu ban sao thi
// moi ban dem rieng mot so, luc do phai chuyen cho dem sang Redis.
const { loi } = require('./error.mw');

const KHOA_TOI_DA = 5000;

/**
 * Chan khi mot IP goi qua `soLuot` lan trong `trongMs` mili giay.
 * Cua so TRUOT: dem cac luot con nam trong khoang thoi gian lui lai tu bay gio, khong
 * reset theo moc chan — ke do khong the doi het phut roi ban don mot loat gap doi.
 * Moi lan goi ham nay tao mot so dem RIENG, nen /login va /register khong an quota cua nhau.
 */
module.exports = function rateLimitMw({ soLuot = 10, trongMs = 60 * 1000 } = {}) {
  const dem = new Map();

  return function chanQuaNhieuLuot(req, res, next) {
    const khoa = req.ip ?? 'khong_ro';
    const bayGio = Date.now();
    const con = (dem.get(khoa) ?? []).filter((moc) => bayGio - moc < trongMs);

    if (con.length >= soLuot) {
      dem.set(khoa, con);
      // Luot cu nhat roi khoi cua so luc nao thi luc do co cho trong.
      const choThem = Math.ceil((trongMs - (bayGio - con[0])) / 1000);
      res.set('Retry-After', String(choThem));
      return next(loi(429, `Ban thu qua nhieu lan. Doi ${choThem} giay roi thu lai.`));
    }

    con.push(bayGio);
    dem.set(khoa, con);

    // Don rac: Map khong tu xoa khoa cu, de lau se phinh bo nho.
    if (dem.size > KHOA_TOI_DA) {
      for (const [k, v] of dem) {
        if (v.every((moc) => bayGio - moc >= trongMs)) dem.delete(k);
      }
    }
    next();
  };
};
