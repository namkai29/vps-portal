'use client';
// Khung chung cua trang san pham /vps/<ma> (theo mau). Nhan MOT ban ghi nhom (plan_groups)
// — ten va bon doan chu quang cao doc tu CSDL; goi, vung, so cot luoi va so cot bang so sanh
// deu sinh theo du lieu API.
import { useState } from 'react';
import BangSoSanh from './BangSoSanh';
import BieuTuong from './BieuTuong';
import HinhMinhHoa from './HinhMinhHoa';
import NganKeo from './NganKeo';
import TheGoi from './TheGoi';
import { dungGoi, dungVung } from './duLieu';
import { bangThongChung, khoangDia } from './thongSo';

const LUOI = 'grid gap-6 lg:gap-7 [grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr))]';

export default function TrangSanPham({ nhom }) {
  const { goi, loi, dangTai } = dungGoi(nhom.code);
  const vung = dungVung();
  const [goiChon, setGoiChon] = useState(null);
  const ten = nhom.name;
  const { mo_ta: moTa, bo_xu_ly: boXuLy, luu_tru: luuTru, do_tin_cay: doTinCay } = nhom;

  const THONG_SO_CHUNG = [
    { icon: 'cpu', ten: 'Bộ xử lý', chu: boXuLy },
    { icon: 'hard-drive', ten: 'Lưu trữ', chu: khoangDia(goi) ? `${luuTru} · ${khoangDia(goi)}` : luuTru },
    { icon: 'globe', ten: 'Mạng', chu: bangThongChung(goi) ?? 'Băng thông theo từng gói' },
    { icon: 'shield-check', ten: 'Độ tin cậy', chu: doTinCay },
  ];

  return (
    <main className="bg-white">
      <section className="border-b border-vien-nhat bg-gradient-to-b from-nen-nhat to-white">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 lg:py-16">
          <div className="grid items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="flex flex-col justify-center lg:col-span-7">
              <p className="text-sm font-medium text-nhan">Sản phẩm · {ten}</p>
              <h1 className="mt-2 text-balance font-display font-bold tracking-tight text-chu" style={{ fontSize: 'clamp(2rem, 3.4vw, 2.85rem)' }}>
                {ten}
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-chu-phu sm:text-[16px]">{moTa}</p>
            </div>
            <div className="lg:col-span-5">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-vien bg-[#EEF6FC] lg:aspect-auto lg:h-full lg:min-h-[210px]">
                <HinhMinhHoa kieu={nhom.code} />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pt-12 sm:px-8">
        <div className="overflow-hidden rounded-2xl border border-vien bg-vien-nhat">
          <div className="grid gap-px [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))]">
            {THONG_SO_CHUNG.map((t) => (
              <div key={t.ten} className="flex flex-col items-start bg-white p-6">
                <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#D4E8F8] bg-nen-xanh text-nhan">
                  <BieuTuong ten={t.icon} className="h-5 w-5" net={1.75} />
                </div>
                <p className="text-xs font-medium text-chu-nhat">{t.ten}</p>
                <p className="mt-1 text-[15px] font-semibold tabular-nums text-chu">{t.chu}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        {dangTai ? (
          <div className={LUOI}>
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-[520px] animate-pulse rounded-2xl border border-vien bg-nen-nhat" />
            ))}
          </div>
        ) : loi ? (
          <p className="text-sm text-red-700">{loi}</p>
        ) : goi.length === 0 ? (
          <p className="text-sm text-chu-nhat">Hiện chưa có gói {ten} nào đang bán.</p>
        ) : (
          <div className={LUOI} data-luoi-goi>
            {goi.map((g) => (
              <TheGoi key={g.id} goi={g} vung={vung} kieu="day" onChon={setGoiChon} />
            ))}
          </div>
        )}
      </section>

      {goi.length > 0 && (
        <section className="border-t border-vien-nhat bg-nen-nhat py-16">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mb-8">
              <h2 className="font-display text-2xl font-bold tracking-tight text-chu">So sánh thông số {ten}</h2>
              <p className="mt-2 text-sm text-chu-phu">
                {vung.length > 0
                  ? `Đồng giá tại cả ${vung.length} khu vực: ${vung.map((v) => v.name).join(' · ')}.`
                  : 'Đồng giá tại mọi khu vực máy chủ.'}
              </p>
            </div>
            <BangSoSanh goi={goi} vung={vung} onChon={setGoiChon} />
          </div>
        </section>
      )}

      {goiChon && <NganKeo goi={goiChon} onDong={() => setGoiChon(null)} />}
    </main>
  );
}
