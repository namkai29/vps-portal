// Man "Mã giảm giá" — chua dung. Xem _phan/ManChoDung.js.
import ManChoDung from '../_phan/ManChoDung';

export default function QuanTriMaGiamGia() {
  return (
    <ManChoDung
      tieuDe="Mã giảm giá"
      moTa="Mã khuyến mãi, mức giảm và số lượt đã dùng."
      bang={['promo_codes']}
    />
  );
}
