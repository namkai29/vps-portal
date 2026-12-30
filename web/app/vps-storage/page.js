// Trang VPS Storage: chi truyen chu gioi thieu, moi thong so goi doc tu API trong TrangSanPham.
import TrangSanPham from '../_phan/TrangSanPham';

export const metadata = { title: 'VPS Storage — VPS Portal' };

export default function VpsStorage() {
  return (
    <TrangSanPham
      dong="storage"
      moTa="Máy chủ ảo lưu trữ dung lượng lớn, tối ưu cho sao lưu định kỳ, lưu trữ tệp tin và kho dữ liệu doanh nghiệp."
      boXuLy="Intel Xeon · RAM ECC"
      luuTru="NVMe SSD"
      doTinCay="99,98% SLA · Bảo vệ dữ liệu"
    />
  );
}
