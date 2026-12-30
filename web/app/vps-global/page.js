// Trang VPS Global: chi truyen chu gioi thieu, moi thong so goi doc tu API trong TrangSanPham.
import TrangSanPham from '../_phan/TrangSanPham';

export const metadata = { title: 'VPS Global — VPS Portal' };

export default function VpsGlobal() {
  return (
    <TrangSanPham
      dong="global"
      moTa="Máy chủ ảo cân bằng giữa hiệu năng xử lý, tốc độ lưu trữ NVMe và chi phí tối ưu, sẵn sàng đáp ứng linh hoạt nhiều quy mô hệ thống khác nhau."
      boXuLy="AMD EPYC · RAM ECC"
      luuTru="NVMe Gen 4 SSD"
      doTinCay="99,98% SLA · Giám sát 24/7"
    />
  );
}
