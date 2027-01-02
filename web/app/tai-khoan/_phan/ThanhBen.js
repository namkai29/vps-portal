'use client';
// Thanh ben khu khach: co dinh ben trai tu 1024px, duoi do thu thanh nut ba gach va truot ra.
// Chia khoi co tieu de (Dich vu / Tai khoan / Ho tro) nhu bang dieu khien mau.
// Muc chua lam boc <ChuaLam>: thay hinh hai nhung con tro cam, bam khong di dau.
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import BieuTuong, { DauHieu } from '../../_phan/BieuTuong';
import ChuaLam from '../../_phan/ChuaLam';
import { dangXuat } from '../../_phan/phien';
import { KHOI } from './muc';

const LOP_MUC = 'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors';

export default function ThanhBen({ nguoi }) {
  const duong = usePathname();
  const [mo, setMo] = useState(false);
  const [dangRa, setDangRa] = useState(false);

  // Doi man thi dong ngan keo, khong de no che noi dung vua mo.
  useEffect(() => setMo(false), [duong]);

  return (
    <>
      <button
        type="button"
        onClick={() => setMo(true)}
        aria-label="Mở thanh điều hướng"
        className="fixed left-4 top-3.5 z-30 inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border border-vien bg-white text-chu shadow-sm lg:hidden"
      >
        <BieuTuong ten="menu" className="h-5 w-5" />
      </button>

      {mo && (
        <div
          onClick={() => setMo(false)}
          aria-hidden="true"
          className="fixed inset-0 z-40 bg-toi-dam/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[248px] flex-col border-r border-vien bg-white transition-transform duration-200 lg:translate-x-0 ${
          mo ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-vien px-5">
          <a href="/tai-khoan" className="inline-flex items-center gap-2.5" aria-label="Khu khách hàng VPS Portal">
            <DauHieu id="logo-khach" className="h-8 w-8" />
            <span className="font-display text-[19px] font-bold leading-none tracking-tight text-chu">
              <span className="text-nhan">VPS</span> Portal
            </span>
          </a>
          <button
            type="button"
            onClick={() => setMo(false)}
            aria-label="Đóng thanh điều hướng"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-chu-nhat hover:text-chu lg:hidden"
          >
            <BieuTuong ten="x" className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-3">
          {KHOI.map((khoi, i) => (
            <div key={khoi.nhom ?? 'dau'}>
              {khoi.nhom && (
                <p className={`px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-chu-mo ${i === 0 ? 'pt-1' : 'pt-4'}`}>
                  {khoi.nhom}
                </p>
              )}
              <ul className="space-y-1">
                {khoi.muc.map((m) => {
                  if (m.chuaLam) {
                    return (
                      <li key={m.href}>
                        <ChuaLam className={`${LOP_MUC} text-chu-phu`}>
                          <BieuTuong ten={m.bieuTuong} className="h-[18px] w-[18px] shrink-0" />
                          <span className="truncate">{m.ten}</span>
                        </ChuaLam>
                      </li>
                    );
                  }
                  // Trang con (/tai-khoan/don-hang/5) van sang muc cha. '/' va '/tai-khoan' la tien to
                  // cua moi duong khac nen chi so bang nhau voi hai muc do.
                  const dangO =
                    duong === m.href ||
                    (m.href !== '/' && m.href !== '/tai-khoan' && duong.startsWith(`${m.href}/`));
                  return (
                    <li key={m.href}>
                      <a
                        href={m.href}
                        aria-current={dangO ? 'page' : undefined}
                        className={`${LOP_MUC} ${dangO ? 'bg-nhan text-white' : 'text-chu-phu hover:bg-nen-chon hover:text-chu'}`}
                      >
                        <BieuTuong ten={m.bieuTuong} className="h-[18px] w-[18px] shrink-0" />
                        <span className="truncate">{m.ten}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-vien px-4 py-4">
          <p className="truncate font-mono text-[13px] text-chu-phu" title={nguoi?.email}>
            {nguoi?.email ?? ''}
          </p>
          <button
            type="button"
            disabled={dangRa}
            onClick={() => {
              setDangRa(true);
              dangXuat('/');
            }}
            className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-vien-o px-3 py-2 text-sm font-semibold text-chu transition-colors hover:border-vien-dam disabled:cursor-not-allowed disabled:opacity-60"
          >
            <BieuTuong ten="log-out" className="h-4 w-4" />
            {dangRa ? 'Đang thoát…' : 'Đăng xuất'}
          </button>
        </div>
      </aside>
    </>
  );
}
