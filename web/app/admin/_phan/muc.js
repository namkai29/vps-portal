// Muc luc khu quan tri. Moi muc ung voi mot bang nghiep vu that trong CSDL — khong co
// muc nao la hang trung bay. Them man moi thi them mot dong o day la thanh ben tu co.
export const MUC = [
  { href: '/admin', ten: 'Tổng quan', bieuTuong: 'gauge', bang: [] },
  { href: '/admin/khach-hang', ten: 'Khách hàng', bieuTuong: 'users', bang: ['users', 'wallets'] },
  { href: '/admin/may-chu-ao', ten: 'Máy chủ ảo', bieuTuong: 'server', bang: ['vms', 'ip_pool'] },
  { href: '/admin/don-hang', ten: 'Đơn hàng', bieuTuong: 'file-text', bang: ['orders', 'order_items'] },
  {
    href: '/admin/hoa-don',
    ten: 'Hoá đơn & thanh toán',
    bieuTuong: 'credit-card',
    bang: ['invoices', 'invoice_items', 'payments', 'wallet_transactions'],
  },
  { href: '/admin/danh-muc', ten: 'Danh mục', bieuTuong: 'layers', bang: ['plan_groups', 'plans', 'regions', 'os_templates'] },
  { href: '/admin/ma-giam-gia', ten: 'Mã giảm giá', bieuTuong: 'tag', bang: ['promo_codes'] },
  { href: '/admin/ho-tro', ten: 'Hỗ trợ', bieuTuong: 'headset', bang: ['tickets', 'ticket_replies'] },
  { href: '/admin/cai-dat', ten: 'Cài đặt', bieuTuong: 'settings', bang: ['settings'] },
];

// Tim muc dang mo de to sang thanh ben va lay ten lam tieu de man hinh.
// '/admin' la tien to cua moi duong khac nen phai so bang nhau, khong dung startsWith.
export function mucDangMo(duong) {
  return MUC.find((m) => m.href === duong) ?? null;
}
