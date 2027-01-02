// Man "Khách hàng" — chua dung. Xem _phan/ManChoDung.js.
import ManChoDung from '../_phan/ManChoDung';

export default function QuanTriKhachHang() {
  return (
    <ManChoDung
      tieuDe="Khách hàng"
      moTa="Danh sách tài khoản khách, số dư ví và trạng thái khoá."
      bang={['users', 'wallets']}
    />
  );
}
