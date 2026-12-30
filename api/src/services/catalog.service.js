'use strict';
// Nghiep vu danh muc. Doc cho khach thi CAT BOT truong ha tang; doc cho quan tri thi du.
const regionModel = require('../models/region.model');
const planModel = require('../models/plan.model');
const osModel = require('../models/osTemplate.model');
const { loi } = require('../middlewares/error.mw');

// Ba ham gon duoi day la hang rao duy nhat giua CSDL va khach. Moi truong Proxmox
// (pve_node, pve_pool, network_bridge, vmid_min, vmid_max, pve_template_vmid) la ban do
// ha tang: lo ra la giup nguoi do. Them truong moi vao bang thi KHONG tu dong lot ra ngoai.
function gonVung(v) {
  return { id: v.id, code: v.code, name: v.name };
}

function gonGoi(g) {
  return {
    id: g.id, code: g.code, product_line: g.product_line, name: g.name,
    vcpu: g.vcpu, ram_mb: g.ram_mb, disk_gb: g.disk_gb, bandwidth: g.bandwidth,
    price_month: g.price_month, price_year: g.price_year,
    is_featured: g.is_featured === 1 || g.is_featured === true ? 1 : 0,
  };
}

function gonOs(h) {
  return { id: h.id, name: h.name, family: h.family, region_id: h.region_id };
}

async function vungCongKhai() {
  const ds = await regionModel.findAll({ chiBat: true });
  return ds.map(gonVung);
}

async function goiCongKhai(line = null) {
  const ds = await planModel.findAll({ chiBat: true, line });
  return ds.map(gonGoi);
}

/**
 * He dieu hanh cho khach: HAI lop loc.
 *   1. Chinh dong do phai is_active = 1
 *   2. Vung chua no cung phai dang bat
 * Nho lop 2 ma tat mot vung la moi he dieu hanh cua vung do bien khoi danh muc cong khai,
 * du tung dong van is_active = 1.
 */
async function osCongKhai(regionId = null) {
  const vungBat = await regionModel.findAll({ chiBat: true });
  const idBat = new Set(vungBat.map((v) => Number(v.id)));
  if (regionId !== null && !idBat.has(regionId)) return [];
  const ds = await osModel.findAll({ chiBat: true, regionId });
  return ds.filter((h) => idBat.has(Number(h.region_id))).map(gonOs);
}

/** Ban day du cho quan tri: du truong, ke ca dong da tat. */
async function toanBoChoQuanTri() {
  const [regions, plans, os] = await Promise.all([
    regionModel.findAll(),
    planModel.findAll(),
    osModel.findAll(),
  ]);
  return { regions, plans, os };
}

/**
 * Sua ten, chu bang thong va gia cua mot goi. Nhan truong nao sua truong do.
 * Luat: gia theo nam khong duoc thap hon gia theo thang. Phai so CA HAI gia sau khi gop
 * voi gia cu — nguoi dung co the chi gui mot trong hai, va gia tu CSDL ve dang CHUOI nen
 * bat buoc Number() truoc khi so.
 */
async function suaGoi(id, truong) {
  const cu = await planModel.findById(id);
  if (!cu) throw loi(404, 'Khong thay goi');
  const thang = truong.priceMonth !== undefined ? truong.priceMonth : Number(cu.price_month);
  const nam = truong.priceYear !== undefined ? truong.priceYear : Number(cu.price_year);
  if (nam < thang) throw loi(400, 'Gia theo nam khong duoc thap hon gia theo thang');
  await planModel.capNhat(id, truong);
  return gonGoi(await planModel.findById(id));
}

/** Tat goi cuoi cung dang ban thi bang gia trong tron — chan lai. */
async function batTatGoi(id, isActive) {
  const goi = await planModel.findById(id);
  if (!goi) throw loi(404, 'Khong thay goi');
  if (isActive === 0 && Number(goi.is_active) === 1) {
    const con = await planModel.demDangBat();
    if (con <= 1) throw loi(400, 'Phai con it nhat mot goi dang ban');
  }
  await planModel.datActive(id, isActive);
  return { id, is_active: isActive };
}

/** Nhu tren, cho vung. Tat vung con keo theo he dieu hanh cua vung khoi danh muc cong khai. */
async function batTatVung(id, isActive) {
  const vung = await regionModel.findById(id);
  if (!vung) throw loi(404, 'Khong thay vung');
  if (isActive === 0 && Number(vung.is_active) === 1) {
    const con = await regionModel.demDangBat();
    if (con <= 1) throw loi(400, 'Phai con it nhat mot vung dang ban');
  }
  await regionModel.datActive(id, isActive);
  return { id, is_active: isActive };
}

/**
 * He dieu hanh KHONG co luat "cai cuoi cung": tat het he dieu hanh cua mot vung la chuyen
 * hop le — vung do tam khong nhan may moi.
 */
async function batTatOs(id, isActive) {
  const os = await osModel.findById(id);
  if (!os) throw loi(404, 'Khong thay he dieu hanh');
  await osModel.datActive(id, isActive);
  return { id, is_active: isActive };
}

module.exports = {
  gonVung, gonGoi, gonOs,
  vungCongKhai, goiCongKhai, osCongKhai, toanBoChoQuanTri,
  suaGoi, batTatGoi, batTatVung, batTatOs,
};
