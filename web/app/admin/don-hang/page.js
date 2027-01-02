// Man "Đơn hàng" — chua dung. Xem _phan/ManChoDung.js.
import ManChoDung from '../_phan/ManChoDung';

export default function QuanTriDonHang() {
  return (
    <ManChoDung
      tieuDe="Đơn hàng"
      moTa="Đơn khách đặt và các dòng gói trong từng đơn."
      bang={['orders', 'order_items']}
    />
  );
}
