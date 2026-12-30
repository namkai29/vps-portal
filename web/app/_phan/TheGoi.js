'use client';
// Mot the goi. Moi con so trong the deu den tu API, cach doc thong so lay tu thongSo.js.
// kieu = 'gon' (trang chu: luoi 2x2) | 'day' (trang san pham: danh sach doc).
// noiBat = the nen toi nhu mau, chi bat cho goi is_featured.
import BieuTuong, { CoVung } from './BieuTuong';
import { tien } from './tien';
import { CHI_TIEU, DONG } from './thongSo';

function CacCo({ vung }) {
  if (vung.length === 0) return null;
  return (
    <span className="inline-flex items-center gap-2">
      {vung.map((v) => (
        <CoVung key={v.id} vung={v} />
      ))}
    </span>
  );
}

function TheGon({ goi, vung, noiBat, onChon }) {
  const mauPhu = noiBat ? 'text-[#9EC5EA]' : 'text-chu-nhat';
  const vienTrong = noiBat ? 'border-white/15' : 'border-vien-nhat';
  return (
    <article
      className={`flex flex-col rounded-2xl p-7 transition-transform duration-200 hover:-translate-y-0.5 sm:p-8 ${
        noiBat
          ? 'border border-[#14437A] bg-gradient-to-b from-toi to-toi-dam text-white shadow-lg'
          : 'border border-vien bg-white text-chu hover:border-vien-dam'
      }`}
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className={`font-medium ${noiBat ? 'text-[#7DD3FC]' : 'text-nhan'}`}>
          {DONG[goi.product_line]?.ten ?? goi.product_line}
        </span>
        {noiBat && <span className="font-medium text-[#BAE6FD]">Tiêu biểu</span>}
      </div>
      <h3 className={`mt-2 font-display text-2xl font-bold tracking-tight ${noiBat ? 'text-white' : 'text-chu'}`}>
        {goi.name}
      </h3>
      <div className="mt-6 flex items-baseline gap-1">
        <span className={`font-mono text-3xl font-bold tabular-nums sm:text-[34px] ${noiBat ? 'text-white' : 'text-chu'}`}>
          {tien(goi.price_month)}
        </span>
        <span className={`text-sm ${mauPhu}`}>/tháng</span>
      </div>
      <p className={`mt-1.5 text-xs tabular-nums ${mauPhu}`}>Năm: {tien(goi.price_year)}</p>

      <div className={`mt-7 grid flex-1 grid-cols-2 gap-x-4 gap-y-5 border-t pt-6 ${vienTrong}`}>
        {CHI_TIEU.map((ct) => (
          <div key={ct.ma}>
            <p className={`text-xs ${mauPhu}`}>{ct.ten}</p>
            <p className="mt-0.5 text-[15px] font-semibold leading-snug tabular-nums">{ct.doc(goi)}</p>
          </div>
        ))}
      </div>

      {vung.length > 0 && (
        <div className={`mt-6 flex items-center justify-between gap-3 border-t pt-4 ${vienTrong}`}>
          <span className={`text-xs ${mauPhu}`}>Địa điểm đồng giá</span>
          <CacCo vung={vung} />
        </div>
      )}

      <button
        type="button"
        onClick={() => onChon(goi)}
        className={`mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
          noiBat ? 'bg-[#38BDF8] text-[#072240] hover:bg-[#7DD3FC]' : 'bg-nhan text-white hover:bg-nhan-dam'
        }`}
      >
        <span>Chọn cấu hình</span>
        <BieuTuong ten="arrow-right" className="h-4 w-4" />
      </button>
    </article>
  );
}

function TheDay({ goi, vung, onChon }) {
  return (
    <article className="flex flex-col rounded-2xl border border-vien bg-white p-7 transition-transform duration-200 hover:-translate-y-0.5 hover:border-vien-dam">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-xl font-bold tracking-tight text-chu">{goi.name}</h2>
        {goi.is_featured === 1 && (
          <span className="shrink-0 rounded-full bg-nen-xanh px-2.5 py-1 text-[11px] font-semibold text-nhan">Tiêu biểu</span>
        )}
      </div>
      <dl className="mt-6 flex-1 divide-y divide-vien-nhat border-b border-vien-nhat">
        {CHI_TIEU.map((ct) => (
          <div key={ct.ma} className="py-3">
            <dt className="text-xs text-chu-nhat">{ct.ten}</dt>
            <dd className="mt-0.5 text-[15px] font-medium tabular-nums text-chu">{ct.doc(goi)}</dd>
          </div>
        ))}
        {vung.length > 0 && (
          <div className="py-3">
            <dt className="mb-1.5 text-xs text-chu-nhat">Địa điểm</dt>
            <dd><CacCo vung={vung} /></dd>
          </div>
        )}
      </dl>
      <div className="mt-6">
        <div className="flex items-baseline gap-1">
          <span className="font-mono text-3xl font-bold tabular-nums text-chu">{tien(goi.price_month)}</span>
          <span className="text-sm text-chu-nhat">/tháng</span>
        </div>
        <p className="mt-2 text-xs leading-relaxed tabular-nums text-chu-nhat">Năm: {tien(goi.price_year)}</p>
      </div>
      <button
        type="button"
        onClick={() => onChon(goi)}
        className="mt-6 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-nhan px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-nhan-dam"
      >
        <span>Cấu hình</span>
        <BieuTuong ten="arrow-right" className="h-4 w-4" />
      </button>
    </article>
  );
}

export default function TheGoi({ goi, vung = [], kieu = 'gon', noiBat = false, onChon }) {
  if (kieu === 'day') return <TheDay goi={goi} vung={vung} onChon={onChon} />;
  return <TheGon goi={goi} vung={vung} noiBat={noiBat} onChon={onChon} />;
}
