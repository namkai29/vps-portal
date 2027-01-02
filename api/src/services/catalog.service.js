'use strict';
// Nghiep vu danh muc. Doc cho khach thi CAT BOT truong ha tang; doc cho quan tri thi du.
const regionModel = require('../models/region.model');
const planModel = require('../models/plan.model');
const osModel = require('../models/osTemplate.model');
const planGroupModel = require('../models/planGroup.model');
const { loi } = require('../middlewares/error.mw');
const { tx } = require('../../db/mysql');

// Ba ham gon duoi day la hang rao duy nhat giua CSDL va khach. Moi truong Proxmox
// (pve_node, pve_pool, network_bridge, vmid_min, vmid_max, pve_template_vmid) la ban do
// ha tang: lo ra la giup nguoi do. Them truong moi vao bang thi KHONG tu dong lot ra ngoai.
function gonVung(v) {
  return { id: v.id, code: v.code, name: v.name };
}

/**
 * `nhom` la ban ghi plan_groups chua goi do. Duong quan tri khong truyen thi group_code /
 * group_name de null — man quan tri tu tra ten nhom tu danh sach groups no da co.
 */
function gonGoi(g, nhom = null) {
  return {
    id: g.id, code: g.code, group_id: g.group_id,
    group_code: nhom ? nhom.code : null,
    group_name: nhom ? nhom.name : null,
    name: g.name, vcpu: g.vcpu, ram_mb: g.ram_mb, disk_gb: g.disk_gb,
    bandwidth: g.bandwidth, price_month: g.price_month, price_year: g.price_year,
    is_featured: g.is_featured === 1 || g.is_featured === true ? 1 : 0,
  };
}

// Nhom khong co truong ha tang nao nen tra du cot, tru created_at.
function gonNhom(n) {
  return {
    id: n.id, code: n.code, name: n.name, mo_ta: n.mo_ta,
    bo_xu_ly: n.bo_xu_ly, luu_tru: n.luu_tru, do_tin_cay: n.do_tin_cay,
    sort_order: n.sort_order, is_active: n.is_active,
  };
}

function gonOs(h) {
  return { id: h.id, name: h.name, family: h.family, region_id: h.region_id };
}

async function vungCongKhai() {
  const ds = await regionModel.findAll({ chiBat: true });
  return ds.map(gonVung);
}

async function nhomCongKhai() {
  const ds = await planGroupModel.findAll({ chiBat: true });
  return ds.map(gonNhom);
}

/**
 * Goi cho khach: HAI lop loc.
 *   1. Chinh goi do phai is_active = 1
 *   2. Nhom chua no cung phai dang bat
 * Nho lop 2 ma tat mot nhom la moi goi cua nhom bien khoi trang chu, bang gia va khoi
 * "Tieu bieu" — khong phai tat tung goi.
 * maNhom la MA nhom ('global'), khong phai id.
 */
async function goiCongKhai(maNhom = null) {
  const nhomBat = await planGroupModel.findAll({ chiBat: true });
  const theoId = new Map(nhomBat.map((n) => [Number(n.id), n]));
  let groupId = null;
  if (maNhom !== null) {
    const nhom = nhomBat.find((n) => n.code === maNhom);
    if (!nhom) return [];
    groupId = nhom.id;
  }
  const ds = await planModel.findAll({ chiBat: true, groupId });
  return ds
    .filter((g) => theoId.has(Number(g.group_id)))
    .map((g) => gonGoi(g, theoId.get(Number(g.group_id))));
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
  const [groups, regions, plans, os] = await Promise.all([
    planGroupModel.findAll(),
    regionModel.findAll(),
    planModel.findAll(),
    osModel.findAll(),
  ]);
  return { groups, regions, plans, os };
}

/**
 * Sua mot goi, nhan truong nao sua truong do (ten, ma, nhom, cau hinh may, gia, tieu bieu).
 * Luat: gia theo nam khong duoc thap hon gia theo thang. Phai so CA HAI gia sau khi gop
 * voi gia cu — nguoi dung co the chi gui mot trong hai, va gia tu CSDL ve dang CHUOI nen
 * bat buoc Number() truoc khi so.
 */
async function suaGoi(id, truong) {
  const cu = await planModel.findById(id);
  if (!cu) throw loi(404, 'Khong thay goi');
  if (truong.code !== undefined && truong.code !== cu.code) {
    if (await planModel.findByCode(truong.code)) throw loi(409, 'Mã gói này đã có rồi');
  }
  if (truong.groupId !== undefined && !(await planGroupModel.findById(truong.groupId))) {
    throw loi(400, 'Nhóm không tồn tại');
  }
  const thang = truong.priceMonth !== undefined ? truong.priceMonth : Number(cu.price_month);
  const nam = truong.priceYear !== undefined ? truong.priceYear : Number(cu.price_year);
  if (nam < thang) throw loi(400, 'Giá theo năm không được thấp hơn giá theo tháng');
  await planModel.capNhat(id, truong);
  const moi = await planModel.findById(id);
  return gonGoi(moi, await planGroupModel.findById(moi.group_id));
}

async function themGoi(truong) {
  if (await planModel.findByCode(truong.code)) throw loi(409, 'Mã gói này đã có rồi');
  if (!(await planGroupModel.findById(truong.groupId))) throw loi(400, 'Nhóm không tồn tại');
  if (truong.priceYear < truong.priceMonth) throw loi(400, 'Giá theo năm không được thấp hơn giá theo tháng');
  const id = await planModel.themMoi(truong);
  const moi = await planModel.findById(id);
  return gonGoi(moi, await planGroupModel.findById(moi.group_id));
}

/**
 * Xoa that khi chua ai dung. Hai khoa ngoai tro toi plans: order_items va vms.
 * Vuong thi 409 kem cau tieng Viet — khong de khoa ngoai noi len thanh 500.
 */
async function xoaGoi(id) {
  const goi = await planModel.findById(id);
  if (!goi) throw loi(404, 'Khong thay goi');
  const { donHang, mayChu } = await planModel.demThamChieu(id);
  if (donHang > 0 || mayChu > 0) {
    const ve = [];
    if (donHang > 0) ve.push(`${donHang} đơn hàng`);
    if (mayChu > 0) ve.push(`${mayChu} máy chủ`);
    throw loi(409, `Gói này đã có ${ve.join(' và ')}, không xoá được — hãy tắt bán`);
  }
  if (Number(goi.is_active) === 1 && (await planModel.demDangBat()) <= 1) {
    throw loi(400, 'Phải còn ít nhất một gói đang bán');
  }
  await planModel.xoa(id);
  return { id, da_xoa: true };
}

/** Tat goi cuoi cung dang ban thi bang gia trong tron — chan lai. */
async function batTatGoi(id, isActive) {
  const goi = await planModel.findById(id);
  if (!goi) throw loi(404, 'Khong thay goi');
  if (isActive === 0 && Number(goi.is_active) === 1) {
    const con = await planModel.demDangBat();
    if (con <= 1) throw loi(400, 'Phải còn ít nhất một gói đang bán');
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
    if (con <= 1) throw loi(400, 'Phải còn ít nhất một vùng đang bán');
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

async function themNhom(truong) {
  if (await planGroupModel.findByCode(truong.code)) throw loi(409, 'Mã nhóm này đã có rồi');
  // Khong gui thu tu thi xep cuoi danh sach; khong gui is_active thi mac dinh dang ban.
  const sortOrder = truong.sortOrder ?? (await planGroupModel.thuTuLonNhat()) + 1;
  const isActive = truong.isActive ?? 1;
  const id = await planGroupModel.themMoi({ ...truong, sortOrder, isActive });
  return gonNhom(await planGroupModel.findById(id));
}

async function suaNhom(id, truong) {
  const cu = await planGroupModel.findById(id);
  if (!cu) throw loi(404, 'Khong thay nhom');
  if (truong.code !== undefined && truong.code !== cu.code) {
    if (await planGroupModel.findByCode(truong.code)) throw loi(409, 'Mã nhóm này đã có rồi');
  }
  await planGroupModel.capNhat(id, truong);
  return gonNhom(await planGroupModel.findById(id));
}

/** Tat nhom cuoi cung dang bat thi mat tien trong tron — chan lai, dung luat cua goi va vung. */
async function batTatNhom(id, isActive) {
  const nhom = await planGroupModel.findById(id);
  if (!nhom) throw loi(404, 'Khong thay nhom');
  if (isActive === 0 && Number(nhom.is_active) === 1) {
    const con = await planGroupModel.demDangBat();
    if (con <= 1) throw loi(400, 'Phải còn ít nhất một nhóm đang bán');
  }
  await planGroupModel.datActive(id, isActive);
  return { id, is_active: isActive };
}

/** Dem truoc roi moi xoa: de khoa ngoai noi len thi khach nhan 500 khong hieu gi. */
async function xoaNhom(id) {
  const nhom = await planGroupModel.findById(id);
  if (!nhom) throw loi(404, 'Khong thay nhom');
  const soGoi = await planGroupModel.demGoi(id);
  if (soGoi > 0) throw loi(409, `Nhóm còn ${soGoi} gói, hãy chuyển các gói sang nhóm khác trước`);
  if (Number(nhom.is_active) === 1 && (await planGroupModel.demDangBat()) <= 1) {
    throw loi(400, 'Phải còn ít nhất một nhóm đang bán');
  }
  await planGroupModel.xoa(id);
  return { id, da_xoa: true };
}

/**
 * huong: 'len' | 'xuong'. Doi cho voi nhom lien ke trong danh sach da sap.
 * Hai cau UPDATE nam trong MOT giao dich: hong giua chung thi khong de hai nhom trung so.
 */
async function doiThuTuNhom(id, huong) {
  const ds = await planGroupModel.findAll();
  const i = ds.findIndex((n) => Number(n.id) === id);
  if (i === -1) throw loi(404, 'Khong thay nhom');
  const j = huong === 'len' ? i - 1 : i + 1;
  if (j < 0 || j >= ds.length) return { id, doi_cho: false };
  await tx((conn) => planGroupModel.doiThuTu(ds[i].id, ds[j].id, conn));
  return { id, doi_cho: true };
}

module.exports = {
  gonVung, gonGoi, gonOs, gonNhom,
  vungCongKhai, goiCongKhai, osCongKhai, nhomCongKhai, toanBoChoQuanTri,
  suaGoi, themGoi, xoaGoi, batTatGoi, batTatVung, batTatOs,
  themNhom, suaNhom, batTatNhom, xoaNhom, doiThuTuNhom,
};
