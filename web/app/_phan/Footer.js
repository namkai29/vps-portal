'use client';
// Chan trang theo mau. Cot san pham doc tu /api/catalog/groups, cot trung tam du lieu tu
// /api/catalog/regions;
// hong hoac rong thi KHONG hien cot do — chan trang khong phai cho bao loi.
import { usePathname } from 'next/navigation';
import { Logo } from './BieuTuong';
import ChuaLam from './ChuaLam';
import { dungNhom, dungVung } from './duLieu';
import { anKhung } from './Header';

const LOP_LIEN_KET = 'transition-colors hover:text-nhan';

export default function Footer() {
  const duong = usePathname();
  const vung = dungVung();
  const { nhom } = dungNhom();

  if (anKhung(duong)) return null;

  return (
    <footer className="border-t border-vien bg-nen-nhat">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid gap-10 [grid-template-columns:repeat(auto-fit,minmax(170px,1fr))] lg:[grid-template-columns:5fr_2fr_2fr_3fr]">
          <div className="space-y-4">
            <a href="/" aria-label="VPS Portal - Về trang chủ" className="inline-block transition-opacity hover:opacity-90">
              <Logo id="logo-chan" />
            </a>
            <p className="max-w-md text-[15px] leading-relaxed text-chu-phu">
              Nền tảng kinh doanh và quản lý dịch vụ VPS Global và VPS Storage đặt tại Ukraine và Hà Lan.
            </p>
            <p className="text-sm text-chu-nhat">
              Hỗ trợ kỹ thuật: <ChuaLam>Gửi yêu cầu hỗ trợ</ChuaLam>
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-chu">Điều hướng</h3>
            <ul className="space-y-2.5 text-sm text-chu-phu">
              <li><a href="/" className={LOP_LIEN_KET}>Trang chủ</a></li>
              <li><a href="/gioi-thieu" className={LOP_LIEN_KET}>Giới thiệu</a></li>
              <li><a href="/dang-nhap" className={LOP_LIEN_KET}>Đăng nhập</a></li>
              <li><a href="/dang-ky" className={LOP_LIEN_KET}>Đăng ký tài khoản</a></li>
              <li><ChuaLam>Khu vực khách hàng</ChuaLam></li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-chu">Sản phẩm</h3>
            <ul className="space-y-2.5 text-sm text-chu-phu">
              {nhom.map((n) => (
                <li key={n.code}><a href={`/vps/${n.code}`} className={LOP_LIEN_KET}>{n.name}</a></li>
              ))}
            </ul>
          </div>

          {vung.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-chu">Trung tâm dữ liệu</h3>
              <ul className="space-y-2.5 text-sm text-chu-phu">
                {vung.map((v) => (
                  <li key={v.id}>{v.name}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-vien pt-6 text-xs text-chu-nhat sm:flex-row sm:items-center">
          <p>© 2026 VPS Portal · Đồ án tốt nghiệp</p>
          <p>Hạ tầng VPS Ukraine &amp; Hà Lan</p>
        </div>
      </div>
    </footer>
  );
}
