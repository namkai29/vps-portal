// Man "Cài đặt" — chua dung. Xem _phan/ManChoDung.js.
import ManChoDung from '../_phan/ManChoDung';

export default function QuanTriCaiDat() {
  return (
    <ManChoDung
      tieuDe="Cài đặt"
      moTa="Tham số vận hành của hệ thống lưu trong bảng settings."
      bang={['settings']}
    />
  );
}
