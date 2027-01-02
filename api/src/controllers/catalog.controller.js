'use strict';
// Kiem dau vao, goi service, tra JSON. Khong viet SQL, khong chua luat nghiep vu.
const catalogService = require('../services/catalog.service');
const { loi } = require('../middlewares/error.mw');

/** Tra ve so nguyen duong, hoac null neu khong phai. Dung cho :id va ?region_id=. */
function soNguyenDuong(v) {
  if (typeof v !== 'string' && typeof v !== 'number') return null;
  const n = Number(v);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// 999 trieu/thang: chan go nham them so 0, khong phai tran kinh doanh.
const GIA_TOI_DA = 999999999;

/** Gia tinh bang dong, khong co xu — bat buoc so nguyen de khong sinh ra 89000.004. */
function kiemGia(v, ten) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return `${ten} phải là số`;
  if (!Number.isInteger(v)) return `${ten} phải là số nguyên (đồng)`;
  if (v <= 0) return `${ten} phải lớn hơn 0`;
  if (v > GIA_TOI_DA) return `${ten} vượt quá mức cho phép`;
  return null;
}

/** So nguyen trong khoang — chan go nham mot so 0 vao cau hinh may. */
function kiemSoNguyen(v, ten, min, max) {
  if (typeof v !== 'number' || !Number.isInteger(v)) return `${ten} phải là số nguyên`;
  if (v < min || v > max) return `${ten} phải từ ${min} đến ${max}`;
  return null;
}

/** Ma nam tren URL (/vps/<ma>) nen chi cho chu thuong, so va gach ngang. */
function kiemMa(v) {
  return typeof v === 'string' && /^[a-z0-9-]{2,30}$/.test(v) ? v : null;
}

/** Chuoi hien thi: cat khoang trang hai dau roi do do dai. Tra null neu khong dat. */
function kiemChu(v, min, max) {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  return s.length >= min && s.length <= max ? s : null;
}

/** Than yeu cau bat/tat: dung mot truong is_active, chi nhan 0 hoac 1. */
function kiemBatTat(b) {
  if (!b || typeof b !== 'object') return null;
  return b.is_active === 0 || b.is_active === 1 ? b.is_active : null;
}

async function dsVung(req, res, next) {
  try {
    res.json({ regions: await catalogService.vungCongKhai() });
  } catch (e) {
    next(e);
  }
}

async function dsNhom(req, res, next) {
  try {
    res.json({ groups: await catalogService.nhomCongKhai() });
  } catch (e) {
    next(e);
  }
}

// Thieu `group` thi tra goi cua moi nhom dang ban; co thi phai dung dinh dang ma nhom.
// Ma dung dinh dang ma khong co nhom nao (hoac nhom da tat) thi tra mang rong, khong 404.
async function dsGoi(req, res, next) {
  try {
    const tho = req.query.group;
    let maNhom = null;
    if (tho !== undefined && tho !== '') {
      maNhom = kiemMa(tho);
      if (maNhom === null) throw loi(400, 'group khong hop le');
    }
    res.json({ plans: await catalogService.goiCongKhai(maNhom) });
  } catch (e) {
    next(e);
  }
}

// Thieu region_id thi tra he dieu hanh cua MOI vung dang bat; co thi loc theo vung do.
async function dsOs(req, res, next) {
  try {
    const tho = req.query.region_id;
    let regionId = null;
    if (tho !== undefined && tho !== '') {
      regionId = soNguyenDuong(tho);
      if (regionId === null) throw loi(400, 'region_id khong hop le');
    }
    res.json({ os: await catalogService.osCongKhai(regionId) });
  } catch (e) {
    next(e);
  }
}

// Ban day du cho quan tri: du truong Proxmox va ca dong da tat. Duong nay nam sau
// authMw + roleMw nen den duoc day nghia la da chac chan la admin.
async function quanTriToanBo(req, res, next) {
  try {
    res.json(await catalogService.toanBoChoQuanTri());
  } catch (e) {
    next(e);
  }
}

// Cau hinh may: khoang chan go nham (them mot so 0), khong phai tran kinh doanh.
const CAU_HINH = [
  { khoa: 'vcpu', truong: 'vcpu', ten: 'vCPU', min: 1, max: 64 },
  { khoa: 'ram_mb', truong: 'ramMb', ten: 'RAM (MB)', min: 512, max: 262144 },
  { khoa: 'disk_gb', truong: 'diskGb', ten: 'Ổ đĩa (GB)', min: 10, max: 8192 },
];

// Thu tu kiem khi them moi: thieu truong nao thi bao dung ten truong do.
const TRUONG_GOI = ['code', 'group_id', 'name', 'vcpu', 'ram_mb', 'disk_gb', 'bandwidth',
  'price_month', 'price_year', 'is_active', 'is_featured'];

/**
 * Doc cac truong goi tu than yeu cau, chuyen sang khoa camelCase cho model.
 * `batBuoc` = true (them moi) thi doi du moi truong; sua thi truong nao co gui moi kiem.
 */
function docTruongGoi(b, batBuoc) {
  if (batBuoc) {
    const thieu = TRUONG_GOI.find((k) => b[k] === undefined);
    if (thieu) throw loi(400, `Thiếu trường ${thieu}`);
  }
  const truong = {};
  if (b.code !== undefined) {
    const ma = kiemMa(b.code);
    if (ma === null) throw loi(400, 'Mã gói chỉ gồm chữ thường, số và dấu gạch ngang, 2-30 ký tự');
    truong.code = ma;
  }
  if (b.group_id !== undefined) {
    const id = typeof b.group_id === 'number' ? soNguyenDuong(b.group_id) : null;
    if (id === null) throw loi(400, 'Nhóm không hợp lệ');
    truong.groupId = id;
  }
  if (b.name !== undefined) {
    const ten = kiemChu(b.name, 2, 100);
    if (ten === null) throw loi(400, 'Tên gói phải từ 2 đến 100 ký tự');
    truong.name = ten;
  }
  for (const c of CAU_HINH) {
    if (b[c.khoa] === undefined) continue;
    const sai = kiemSoNguyen(b[c.khoa], c.ten, c.min, c.max);
    if (sai) throw loi(400, sai);
    truong[c.truong] = b[c.khoa];
  }
  if (b.bandwidth !== undefined) {
    const chu = kiemChu(b.bandwidth, 2, 80);
    if (chu === null) throw loi(400, 'Chữ băng thông phải từ 2 đến 80 ký tự');
    truong.bandwidth = chu;
  }
  if (b.price_month !== undefined) {
    const sai = kiemGia(b.price_month, 'Giá theo tháng');
    if (sai) throw loi(400, sai);
    truong.priceMonth = b.price_month;
  }
  if (b.price_year !== undefined) {
    const sai = kiemGia(b.price_year, 'Giá theo năm');
    if (sai) throw loi(400, sai);
    truong.priceYear = b.price_year;
  }
  if (b.is_featured !== undefined) {
    if (b.is_featured !== 0 && b.is_featured !== 1) throw loi(400, 'is_featured chi nhan 0 hoac 1');
    truong.isFeatured = b.is_featured;
  }
  // Bat/tat luc SUA di duong rieng /active (co luat "goi cuoi cung"); chi them moi nhan o day.
  if (batBuoc) {
    if (b.is_active !== 0 && b.is_active !== 1) throw loi(400, 'is_active chi nhan 0 hoac 1');
    truong.isActive = b.is_active;
  }
  return truong;
}

async function quanTriSuaGoi(req, res, next) {
  try {
    const id = soNguyenDuong(req.params.id);
    if (id === null) throw loi(400, 'id khong hop le');
    const truong = docTruongGoi(req.body ?? {}, false);
    if (Object.keys(truong).length === 0) throw loi(400, 'Khong co truong nao de sua');
    res.json({ plan: await catalogService.suaGoi(id, truong) });
  } catch (e) {
    next(e);
  }
}

async function quanTriThemGoi(req, res, next) {
  try {
    const truong = docTruongGoi(req.body ?? {}, true);
    res.status(201).json({ plan: await catalogService.themGoi(truong) });
  } catch (e) {
    next(e);
  }
}

async function quanTriXoaGoi(req, res, next) {
  try {
    const id = soNguyenDuong(req.params.id);
    if (id === null) throw loi(400, 'id khong hop le');
    res.json(await catalogService.xoaGoi(id));
  } catch (e) {
    next(e);
  }
}

async function quanTriBatTatGoi(req, res, next) {
  try {
    const id = soNguyenDuong(req.params.id);
    if (id === null) throw loi(400, 'id khong hop le');
    const isActive = kiemBatTat(req.body);
    if (isActive === null) throw loi(400, 'is_active chi nhan 0 hoac 1');
    res.json(await catalogService.batTatGoi(id, isActive));
  } catch (e) {
    next(e);
  }
}

async function quanTriBatTatVung(req, res, next) {
  try {
    const id = soNguyenDuong(req.params.id);
    if (id === null) throw loi(400, 'id khong hop le');
    const isActive = kiemBatTat(req.body);
    if (isActive === null) throw loi(400, 'is_active chi nhan 0 hoac 1');
    res.json(await catalogService.batTatVung(id, isActive));
  } catch (e) {
    next(e);
  }
}

async function quanTriBatTatOs(req, res, next) {
  try {
    const id = soNguyenDuong(req.params.id);
    if (id === null) throw loi(400, 'id khong hop le');
    const isActive = kiemBatTat(req.body);
    if (isActive === null) throw loi(400, 'is_active chi nhan 0 hoac 1');
    res.json(await catalogService.batTatOs(id, isActive));
  } catch (e) {
    next(e);
  }
}

// Bon doan chu quang cao cua nhom: do dai toi da khop cot VARCHAR trong migration 004.
const CHU_NHOM = [
  { khoa: 'mo_ta', truong: 'moTa', ten: 'Mô tả', max: 500 },
  { khoa: 'bo_xu_ly', truong: 'boXuLy', ten: 'Bộ xử lý', max: 120 },
  { khoa: 'luu_tru', truong: 'luuTru', ten: 'Lưu trữ', max: 120 },
  { khoa: 'do_tin_cay', truong: 'doTinCay', ten: 'Độ tin cậy', max: 120 },
];

const SAI_MA_NHOM = 'Mã nhóm chỉ gồm chữ thường, số và dấu gạch ngang, 2-30 ký tự';
const SAI_TEN_NHOM = 'Tên nhóm phải từ 2 đến 100 ký tự';

/**
 * Doc cac truong nhom tu than yeu cau. `batBuoc` = true (them moi) thi doi du ma va ten,
 * bon doan chu thieu thi mac dinh ''. Sua thi chi nhan truong nao co gui.
 */
function docTruongNhom(b, batBuoc) {
  const truong = {};
  if (batBuoc || b.code !== undefined) {
    const ma = kiemMa(b.code);
    if (ma === null) throw loi(400, SAI_MA_NHOM);
    truong.code = ma;
  }
  if (batBuoc || b.name !== undefined) {
    const ten = kiemChu(b.name, 2, 100);
    if (ten === null) throw loi(400, SAI_TEN_NHOM);
    truong.name = ten;
  }
  for (const c of CHU_NHOM) {
    if (b[c.khoa] === undefined) {
      if (batBuoc) truong[c.truong] = '';
      continue;
    }
    const chu = kiemChu(b[c.khoa], 0, c.max);
    if (chu === null) throw loi(400, `${c.ten} tối đa ${c.max} ký tự`);
    truong[c.truong] = chu;
  }
  if (b.sort_order !== undefined) {
    if (!Number.isInteger(b.sort_order) || b.sort_order < 0 || b.sort_order > 9999)
      throw loi(400, 'Thứ tự phải là số nguyên từ 0 đến 9999');
    truong.sortOrder = b.sort_order;
  }
  // Bat/tat nhom luc SUA di duong rieng /active (co luat "nhom cuoi cung"); chi luc them moi
  // moi nhan is_active o day.
  if (batBuoc && b.is_active !== undefined) {
    if (b.is_active !== 0 && b.is_active !== 1) throw loi(400, 'is_active chi nhan 0 hoac 1');
    truong.isActive = b.is_active;
  }
  return truong;
}

async function quanTriThemNhom(req, res, next) {
  try {
    const truong = docTruongNhom(req.body ?? {}, true);
    res.status(201).json({ group: await catalogService.themNhom(truong) });
  } catch (e) {
    next(e);
  }
}

async function quanTriSuaNhom(req, res, next) {
  try {
    const id = soNguyenDuong(req.params.id);
    if (id === null) throw loi(400, 'id khong hop le');
    const truong = docTruongNhom(req.body ?? {}, false);
    if (Object.keys(truong).length === 0) throw loi(400, 'Khong co truong nao de sua');
    res.json({ group: await catalogService.suaNhom(id, truong) });
  } catch (e) {
    next(e);
  }
}

async function quanTriBatTatNhom(req, res, next) {
  try {
    const id = soNguyenDuong(req.params.id);
    if (id === null) throw loi(400, 'id khong hop le');
    const isActive = kiemBatTat(req.body);
    if (isActive === null) throw loi(400, 'is_active chi nhan 0 hoac 1');
    res.json(await catalogService.batTatNhom(id, isActive));
  } catch (e) {
    next(e);
  }
}

async function quanTriXoaNhom(req, res, next) {
  try {
    const id = soNguyenDuong(req.params.id);
    if (id === null) throw loi(400, 'id khong hop le');
    res.json(await catalogService.xoaNhom(id));
  } catch (e) {
    next(e);
  }
}

async function quanTriThuTuNhom(req, res, next) {
  try {
    const id = soNguyenDuong(req.params.id);
    if (id === null) throw loi(400, 'id khong hop le');
    const huong = req.body?.huong;
    if (huong !== 'len' && huong !== 'xuong') throw loi(400, "huong chi nhan 'len' hoac 'xuong'");
    res.json(await catalogService.doiThuTuNhom(id, huong));
  } catch (e) {
    next(e);
  }
}

module.exports = {
  soNguyenDuong, kiemMa, kiemChu, kiemSoNguyen, dsVung, dsGoi, dsOs, dsNhom, quanTriToanBo,
  quanTriSuaGoi, quanTriThemGoi, quanTriXoaGoi, quanTriBatTatGoi, quanTriBatTatVung, quanTriBatTatOs,
  quanTriThemNhom, quanTriSuaNhom, quanTriBatTatNhom, quanTriXoaNhom, quanTriThuTuNhom,
};
