'use client';
// Dai tren cung khu khach: nut dat may moi + chip tai khoan xo xuong. Lui trai 280px tu 1024px
// de khong nam de len thanh ben; duoi do chua cho nut ba gach cua thanh ben o goc trai.
import { useEffect, useRef, useState } from 'react';
import BieuTuong from '../../_phan/BieuTuong';
import ChuaLam from '../../_phan/ChuaLam';
import { dangXuat } from '../../_phan/phien';

function chuDau(ten = '') {
  return (ten.trim()[0] ?? '?').toUpperCase();
}

export default function DauTrang({ nguoi }) {
  const [mo, setMo] = useState(false);
  const khoi = useRef(null);

  // Bam ra ngoai thi dong bang xo.
  useEffect(() => {
    function bamNgoai(e) {
      if (khoi.current && !khoi.current.contains(e.target)) setMo(false);
    }
    document.addEventListener('mousedown', bamNgoai);
    return () => document.removeEventListener('mousedown', bamNgoai);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-vien bg-white lg:pl-[280px]">
      <div className="flex h-16 items-center justify-end gap-3 px-5 sm:px-8">
        <p className="mr-auto hidden font-display text-[17px] font-bold text-chu lg:block">Khu khách hàng</p>

        <a
          href="/"
          className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-nhan px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-nhan-dam"
        >
          <span aria-hidden="true">+</span>
          Đặt máy chủ mới
        </a>

        <div className="relative" ref={khoi}>
          <button
            type="button"
            aria-expanded={mo}
            aria-haspopup="menu"
            onClick={() => setMo((v) => !v)}
            className="inline-flex cursor-pointer items-center gap-2.5 rounded-lg px-1.5 py-1.5 transition-colors hover:bg-nen-nhat"
          >
            <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-nen-chon font-display text-sm font-bold text-nhan">
              {chuDau(nguoi?.fullName)}
            </span>
            <span className="hidden min-w-0 text-left sm:block">
              <span className="block truncate text-sm font-semibold leading-tight text-chu">{nguoi?.fullName}</span>
              <span className="block truncate font-mono text-[11px] leading-tight text-chu-nhat">{nguoi?.email}</span>
            </span>
            <BieuTuong ten="chevron-down" className={`h-4 w-4 shrink-0 text-chu-nhat transition-transform ${mo ? 'rotate-180' : ''}`} />
          </button>

          {mo && (
            <div role="menu" className="absolute right-0 top-full mt-2 w-60 rounded-xl border border-vien bg-white p-1.5 shadow-lg">
              <p className="border-b border-vien-nhat px-3 pb-2 pt-1 font-mono text-[12px] text-chu-nhat sm:hidden">
                {nguoi?.email}
              </p>
              <ChuaLam className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-chu">
                <BieuTuong ten="users" className="h-4 w-4" />
                Thông tin tài khoản
              </ChuaLam>
              <button
                type="button"
                role="menuitem"
                onClick={() => dangXuat('/')}
                className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-chu transition-colors hover:bg-nen-nhat"
              >
                <BieuTuong ten="log-out" className="h-4 w-4" />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
