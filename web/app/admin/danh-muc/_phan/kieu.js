// Lop CSS va hai thanh phan nho dung chung cho ba the cua man danh muc va trang cau hinh goi.
// Tach ra mot tep de ba the cung mot kieu bang, khong moi the tu chep lai mot ban.

export const oTh = 'whitespace-nowrap border-b border-vien bg-nen-nhat px-3 py-2.5 text-left text-xs font-semibold uppercase tracking-wide text-chu-nhat';
export const oTd = 'border-b border-vien-nhat px-3 py-2.5 align-middle text-chu';
export const oNhap = 'w-full rounded-lg border border-vien-o px-2.5 py-1.5 text-sm text-chu outline-none transition-colors focus:border-nhan';
export const nutChinh = 'cursor-pointer rounded-lg bg-nhan px-3 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-nhan-dam disabled:cursor-not-allowed disabled:opacity-40';
export const nutPhu = 'cursor-pointer rounded-lg border border-vien-o bg-white px-3 py-1.5 text-sm font-semibold text-chu-phu transition-colors hover:text-chu disabled:cursor-not-allowed disabled:opacity-40';
export const nutXoa = 'cursor-pointer rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40';

export function Chip({ bat }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
        bat ? 'bg-emerald-50 text-emerald-700' : 'bg-nen-xanh text-chu-nhat'
      }`}
    >
      {bat ? 'Đang bán' : 'Tạm dừng'}
    </span>
  );
}

export function Khoi({ tieuDe, chuThich, phai, children }) {
  return (
    <section className="mb-8 overflow-hidden rounded-2xl border border-vien bg-white">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-vien px-5 py-4">
        <div>
          <h2 className="font-display text-lg font-bold text-chu">{tieuDe}</h2>
          {chuThich && <p className="mt-1 text-sm text-chu-phu">{chuThich}</p>}
          <p className="mt-1 text-sm text-chu-mo lg:hidden">Vuốt ngang trong bảng để xem hết cột.</p>
        </div>
        {phai && <div className="flex flex-wrap gap-2">{phai}</div>}
      </div>
      <div className="overflow-x-auto">{children}</div>
    </section>
  );
}

// Dai bao ket qua o dau man: xanh khi thanh cong, do khi may chu tu choi (hien nguyen cau).
export function DaiBao({ bao }) {
  if (!bao) return null;
  return (
    <div
      role="status"
      data-bao={bao.kieu}
      className={`mb-6 rounded-xl border px-4 py-3 text-sm font-medium ${
        bao.kieu === 'ok'
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >
      {bao.chu}
    </div>
  );
}
