// Muc luc khu khach. Chia ba khoi nhu mau Vietnix. Muc nao chua co chuc nang thi danh dau
// chuaLam: thanh ben se lam mo va khong cho bam — KHONG dung trang rong de lap cho.
// Mo xong mot viec nho GD3 thi xoa dung mot dong chuaLam o day.
export const KHOI = [
  { nhom: null, muc: [{ ten: 'Trang chủ', href: '/tai-khoan', bieuTuong: 'gauge' }] },
  {
    nhom: 'Dịch vụ',
    muc: [
      { ten: 'Máy chủ của tôi', href: '/tai-khoan/may-chu', bieuTuong: 'server', chuaLam: true },
      { ten: 'Đặt máy chủ mới', href: '/', bieuTuong: 'layers' },
    ],
  },
  {
    nhom: 'Tài khoản',
    muc: [
      { ten: 'Đơn hàng', href: '/tai-khoan/don-hang', bieuTuong: 'file-text', chuaLam: true },
      { ten: 'Hoá đơn', href: '/tai-khoan/hoa-don', bieuTuong: 'credit-card', chuaLam: true },
      { ten: 'Ví & nạp tiền', href: '/tai-khoan/vi', bieuTuong: 'tag', chuaLam: true },
      { ten: 'Thông tin tài khoản', href: '/tai-khoan/ho-so', bieuTuong: 'users', chuaLam: true },
    ],
  },
  {
    nhom: 'Hỗ trợ',
    muc: [{ ten: 'Yêu cầu hỗ trợ', href: '/tai-khoan/ho-tro', bieuTuong: 'headset', chuaLam: true }],
  },
];

// Muc dang mo, de to sang thanh ben. Muc mo (chuaLam) khong bao gio la muc dang mo.
export function mucDangMo(duong) {
  return KHOI.flatMap((k) => k.muc).find((m) => !m.chuaLam && m.href === duong) ?? null;
}
