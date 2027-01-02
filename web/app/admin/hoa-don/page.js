// Man "Hoá đơn & thanh toán" — chua dung. Xem _phan/ManChoDung.js.
import ManChoDung from '../_phan/ManChoDung';

export default function QuanTriHoaDon() {
  return (
    <ManChoDung
      tieuDe="Hoá đơn & thanh toán"
      moTa="Hoá đơn, khoản đã thu và biến động ví của khách."
      bang={['invoices', 'invoice_items', 'payments', 'wallet_transactions']}
    />
  );
}
