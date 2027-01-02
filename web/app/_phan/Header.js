'use client';
// Dau trang theo mau: dai xanh tren cung + thanh dieu huong. An o hai trang dang nhap /
// dang ky vi hai trang do co khung rieng (giong mau).
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import BieuTuong, { Logo } from './BieuTuong';
import ChuaLam from './ChuaLam';
import { dungNhom } from './duLieu';
import { dangXuat, dungNguoiDung } from './phien';

export const TRANG_KHONG_KHUNG = ['/dang-nhap', '/dang-ky'];

// Khu quan tri co bo cuc rieng (thanh ben trai), khong doi mu cua trang ban hang.
export function anKhung(duong) {
  return (
    TRANG_KHONG_KHUNG.includes(duong) ||
    duong === '/admin' ||
    duong.startsWith('/admin/') ||
    duong === '/tai-khoan' ||
    duong.startsWith('/tai-khoan/')
  );
}

function MucNav({ href, dangO, children }) {
  return (
    <a
      href={href}
      className={`relative whitespace-nowrap py-2 text-[15px] font-medium transition-colors ${
        dangO ? 'text-nhan' : 'text-chu-phu hover:text-chu'
      }`}
    >
      {children}
      {dangO && <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-nhan" aria-hidden="true" />}
    </a>
  );
}

function tenNgan(ten = '') {
  // "Nguyen Van A" -> "Van A": chip nho o dau trang chi can hai tu cuoi, nhu mau.
  const tu = ten.trim().split(/\s+/);
  return tu.slice(-2).join(' ');
}

export default function Header() {
  const duong = usePathname();
  const nguoi = dungNguoiDung();
  const [moSanPham, setMoSanPham] = useState(false);
  const [moMenu, setMoMenu] = useState(false);
  const khoiSanPham = useRef(null);
  // Menu San pham sinh tu nhom dang ban. Dang tai thi danh sach rong — nam trong menu xo
  // nen khong lam xo bo cuc.
  const { nhom } = dungNhom();
  const SAN_PHAM = nhom.map((n) => ({ ten: n.name, duong: `/vps/${n.code}` }));

  // Bam ra ngoai thi dong menu San pham
  useEffect(() => {
    function bamNgoai(e) {
      if (khoiSanPham.current && !khoiSanPham.current.contains(e.target)) setMoSanPham(false);
    }
    document.addEventListener('mousedown', bamNgoai);
    return () => document.removeEventListener('mousedown', bamNgoai);
  }, []);

  if (anKhung(duong)) return null;

  const oSanPham = SAN_PHAM.some((s) => s.duong === duong);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-vien bg-white/95 backdrop-blur-sm">
      <div className="w-full bg-gradient-to-r from-[#0B2D6B] via-[#074299] to-[#0052B4] text-white">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-5 text-[13px] sm:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <ChuaLam className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap font-semibold text-[#FFE082]">
              <BieuTuong ten="headset" className="h-4 w-4" />
              <span>Hỗ trợ 24/7</span>
            </ChuaLam>
            <span className="hidden items-center gap-3 text-white/90 sm:flex">
              <ChuaLam className="inline-flex"><BieuTuong ten="phone" className="h-4 w-4" /></ChuaLam>
              <ChuaLam className="inline-flex"><BieuTuong ten="mail" className="h-4 w-4" /></ChuaLam>
              <ChuaLam className="inline-flex"><BieuTuong ten="ticket" className="h-4 w-4" /></ChuaLam>
            </span>
          </div>
          <div className="flex shrink-0 items-center gap-4 sm:gap-6">
            <ChuaLam className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold">
              <BieuTuong ten="file-text" className="h-4 w-4" />
              <span>Blog</span>
            </ChuaLam>
            <ChuaLam className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold">
              <BieuTuong ten="tag" className="h-4 w-4" />
              <span>Khuyến mãi</span>
            </ChuaLam>
          </div>
        </div>
      </div>

      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-8 px-5 sm:px-8">
        <a href="/" aria-label="VPS Portal - Về trang chủ" className="shrink-0 transition-opacity hover:opacity-90">
          <Logo id="logo-dau" />
        </a>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Điều hướng chính">
          <MucNav href="/" dangO={duong === '/'}>Trang chủ</MucNav>
          <div className="relative" ref={khoiSanPham}>
            <button
              type="button"
              aria-expanded={moSanPham}
              aria-haspopup="menu"
              onClick={() => setMoSanPham((v) => !v)}
              className={`relative inline-flex cursor-pointer items-center gap-1 whitespace-nowrap py-2 text-[15px] font-medium transition-colors ${
                oSanPham ? 'text-nhan' : 'text-chu-phu hover:text-chu'
              }`}
            >
              Sản phẩm
              <BieuTuong ten="chevron-down" className={`h-4 w-4 transition-transform ${moSanPham ? 'rotate-180' : ''}`} />
              {oSanPham && <span className="absolute inset-x-0 -bottom-[17px] h-[2px] bg-nhan" aria-hidden="true" />}
            </button>
            {moSanPham && (
              <div role="menu" className="absolute left-1/2 top-full mt-3 w-56 -translate-x-1/2 rounded-xl border border-vien bg-white p-1.5 shadow-lg">
                {SAN_PHAM.map((s) => (
                  <a
                    key={s.duong}
                    role="menuitem"
                    href={s.duong}
                    className={`block rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors hover:bg-nen-nhat ${
                      duong === s.duong ? 'text-nhan' : 'text-chu'
                    }`}
                  >
                    {s.ten}
                  </a>
                ))}
              </div>
            )}
          </div>
          <MucNav href="/gioi-thieu" dangO={duong === '/gioi-thieu'}>Giới thiệu</MucNav>
        </nav>

        <div className="hidden shrink-0 items-center gap-3 md:flex">
          {nguoi ? (
            <>
              <a
                href="/tai-khoan"
                title={`Bảng điều khiển · ${nguoi.email}`}
                className="rounded-lg bg-nen-xanh px-4 py-2.5 text-sm font-semibold text-chu transition-colors hover:bg-nen-chon"
              >
                {tenNgan(nguoi.fullName)}
              </a>
              <button
                type="button"
                onClick={dangXuat}
                title="Đăng xuất"
                className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-vien-o text-chu-phu transition-colors hover:text-chu"
              >
                <BieuTuong ten="log-out" className="h-4 w-4" />
              </button>
            </>
          ) : (
            <a
              href="/dang-nhap"
              className="whitespace-nowrap rounded-lg bg-nhan px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-nhan-dam"
            >
              Đăng nhập
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMoMenu((v) => !v)}
          aria-expanded={moMenu}
          aria-label={moMenu ? 'Đóng menu' : 'Mở menu'}
          className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg text-chu transition-colors hover:bg-nen-nhat md:hidden"
        >
          <BieuTuong ten={moMenu ? 'x' : 'menu'} className="h-6 w-6" />
        </button>
      </div>

      {moMenu && (
        <div className="border-t border-vien bg-white md:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col px-5 py-3 text-[15px] font-medium" aria-label="Điều hướng di động">
            <a href="/" className={`py-2.5 ${duong === '/' ? 'text-nhan' : 'text-chu'}`}>Trang chủ</a>
            {SAN_PHAM.map((s) => (
              <a key={s.duong} href={s.duong} className={`py-2.5 ${duong === s.duong ? 'text-nhan' : 'text-chu'}`}>
                {s.ten}
              </a>
            ))}
            <a href="/gioi-thieu" className={`py-2.5 ${duong === '/gioi-thieu' ? 'text-nhan' : 'text-chu'}`}>Giới thiệu</a>
            <div className="mt-2 border-t border-vien pt-3">
              {nguoi ? (
                <div className="flex items-center justify-between gap-3">
                  <a href="/tai-khoan" className="text-sm font-semibold text-chu">
                    Bảng điều khiển
                  </a>
                  <button type="button" onClick={dangXuat} className="cursor-pointer text-sm font-semibold text-nhan">
                    Đăng xuất
                  </button>
                </div>
              ) : (
                <a href="/dang-nhap" className="block rounded-lg bg-nhan px-5 py-2.5 text-center text-sm font-semibold text-white">
                  Đăng nhập
                </a>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
