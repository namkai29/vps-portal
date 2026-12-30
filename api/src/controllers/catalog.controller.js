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
  if (typeof v !== 'number' || !Number.isFinite(v)) return `${ten} phai la so`;
  if (!Number.isInteger(v)) return `${ten} phai la so nguyen (dong)`;
  if (v <= 0) return `${ten} phai lon hon 0`;
  if (v > GIA_TOI_DA) return `${ten} vuot qua muc cho phep`;
  return null;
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

// Hai dong san pham duy nhat CSDL chap nhan; danh sach nay khop ENUM cua cot product_line.
const DONG_SAN_PHAM = ['global', 'storage'];

// Thieu `line` thi tra ca hai dong; co thi phai la mot trong hai gia tri tren.
async function dsGoi(req, res, next) {
  try {
    const tho = req.query.line;
    let line = null;
    if (tho !== undefined && tho !== '') {
      if (!DONG_SAN_PHAM.includes(tho)) throw loi(400, 'line khong hop le');
      line = tho;
    }
    res.json({ plans: await catalogService.goiCongKhai(line) });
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

async function quanTriSuaGoi(req, res, next) {
  try {
    const id = soNguyenDuong(req.params.id);
    if (id === null) throw loi(400, 'id khong hop le');
    const b = req.body ?? {};
    const truong = {};

    if (b.name !== undefined) {
      if (typeof b.name !== 'string' || b.name.trim().length < 2 || b.name.trim().length > 100)
        throw loi(400, 'Ten goi phai tu 2 den 100 ky tu');
      truong.name = b.name.trim();
    }
    if (b.bandwidth !== undefined) {
      if (typeof b.bandwidth !== 'string' || b.bandwidth.trim().length < 2 || b.bandwidth.trim().length > 80)
        throw loi(400, 'Chu bang thong phai tu 2 den 80 ky tu');
      truong.bandwidth = b.bandwidth.trim();
    }
    if (b.price_month !== undefined) {
      const sai = kiemGia(b.price_month, 'Gia theo thang');
      if (sai) throw loi(400, sai);
      truong.priceMonth = b.price_month;
    }
    if (b.price_year !== undefined) {
      const sai = kiemGia(b.price_year, 'Gia theo nam');
      if (sai) throw loi(400, sai);
      truong.priceYear = b.price_year;
    }
    // vcpu/ram_mb/disk_gb neu co gui kem thi bo qua, khong bao loi: giao dien khong gui
    // chung, chi nguoi goi tay moi gui. Mo them cot nao thi them mot nhanh kiem o tren.
    if (Object.keys(truong).length === 0) throw loi(400, 'Khong co truong nao de sua');

    res.json({ plan: await catalogService.suaGoi(id, truong) });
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

module.exports = {
  soNguyenDuong, dsVung, dsGoi, dsOs, quanTriToanBo,
  quanTriSuaGoi, quanTriBatTatGoi, quanTriBatTatVung, quanTriBatTatOs,
};
