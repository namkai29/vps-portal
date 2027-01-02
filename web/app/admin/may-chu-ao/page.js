// Man "Máy chủ ảo" — chua dung. Xem _phan/ManChoDung.js.
import ManChoDung from '../_phan/ManChoDung';

export default function QuanTriMayChuAo() {
  return (
    <ManChoDung
      tieuDe="Máy chủ ảo"
      moTa="Máy ảo đã cấp cho khách, IP và hạn thanh toán kế tiếp."
      bang={['vms', 'ip_pool']}
    />
  );
}
