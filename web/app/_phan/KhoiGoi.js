'use client';
// Khoi goi o trang chu. Thanh loc: Tieu bieu (is_featured = 1) roi moi nhom dang ban mot nut,
// sinh tu /api/catalog/groups — them nhom trong /admin la co them nut, khong sua ma.
// Bao nhieu goi API tra ve thi bay nhieu the — luoi auto-fit tu chia, khong chot so cot.
import { useState } from 'react';
import BieuTuong from './BieuTuong';
import NganKeo from './NganKeo';
import TheGoi from './TheGoi';

const TIEU_BIEU = { ma: 'tieu-bieu', ten: 'Tiêu biểu', loc: (g) => g.is_featured === 1 };

const LUOI = 'grid items-stretch gap-6 lg:gap-7 [grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr))]';

export default function KhoiGoi({ goi, nhom, vung, loi, dangTai }) {
  const [loc, setLoc] = useState('tieu-bieu');
  const [goiChon, setGoiChon] = useState(null);
  const LOC = [
    TIEU_BIEU,
    ...nhom.map((n) => ({ ma: n.code, ten: n.name, loc: (g) => g.group_code === n.code })),
  ];
  const dangLoc = LOC.find((l) => l.ma === loc) ?? TIEU_BIEU;
  const ds = goi.filter(dangLoc.loc);

  return (
    <section className="border-y border-[#E3EEF8] bg-nen-nhat py-20">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-nhan">Được chọn nhiều nhất</p>
            <h2 className="mt-1.5 text-balance font-display text-3xl font-bold tracking-tight text-chu sm:text-[34px]">
              Các gói phổ biến tại VPS Portal
            </h2>
          </div>
          <div role="tablist" aria-label="Lọc gói theo danh mục" className="inline-flex items-center self-start rounded-xl border border-[#CFE3F4] bg-[#E3EFFA] p-1 lg:self-auto">
            {LOC.map((l) => (
              <button
                key={l.ma}
                type="button"
                role="tab"
                aria-selected={l.ma === loc}
                onClick={() => setLoc(l.ma)}
                className={`cursor-pointer whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                  l.ma === loc ? 'bg-white text-chu shadow-sm' : 'text-chu-phu hover:text-chu'
                }`}
              >
                {l.ten}
              </button>
            ))}
          </div>
        </div>

        {dangTai ? (
          <div className={LUOI}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[440px] animate-pulse rounded-2xl border border-vien bg-white" />
            ))}
          </div>
        ) : loi ? (
          <p className="text-sm text-red-700">{loi}</p>
        ) : ds.length === 0 ? (
          <p className="text-sm text-chu-nhat">Hiện chưa có gói nào trong nhóm này.</p>
        ) : (
          <div className={LUOI} data-luoi-goi>
            {ds.map((g) => (
              <TheGoi
                key={g.id}
                goi={g}
                vung={vung}
                noiBat={loc !== 'tieu-bieu' && g.is_featured === 1}
                onChon={setGoiChon}
              />
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm font-medium">
          {nhom.map((n, i) => (
            <span key={n.code} className="inline-flex items-center gap-6">
              {i > 0 && <span aria-hidden="true" className="text-[#B8D2E8]">·</span>}
              <a href={`/vps/${n.code}`} className="inline-flex items-center gap-1.5 text-nhan transition-colors hover:text-nhan-dam">
                Xem toàn bộ {n.name}
                <BieuTuong ten="arrow-right" className="h-4 w-4" />
              </a>
            </span>
          ))}
        </div>
      </div>

      {goiChon && <NganKeo goi={goiChon} onDong={() => setGoiChon(null)} />}
    </section>
  );
}
