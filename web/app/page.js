'use client';
// Trang chu theo mau. Chu gioi thieu la chu tinh; moi con so ban hang (gia "Tu ...",
// bang thong, so khu vuc, cac the goi) deu tinh tu /api/catalog/plans va /regions.
import BieuTuong from './_phan/BieuTuong';
import HinhMinhHoa from './_phan/HinhMinhHoa';
import KhoiGoi from './_phan/KhoiGoi';
import { dungGoi, dungNhom, dungVung } from './_phan/duLieu';
import { tien } from './_phan/tien';
import { bangThongChung, giaThapNhat, khoangDia, tachBangThong } from './_phan/thongSo';

const LY_DO = [
  {
    icon: 'layers',
    ten: '01. Cấu hình minh bạch, đồng giá theo khu vực',
    chu: 'Mọi gói đều niêm yết rõ thông số và áp dụng chung một mức giá giữa các vị trí máy chủ, không phát sinh phụ phí khu vực.',
  },
  {
    icon: 'zap',
    ten: '02. Triển khai nhanh và quản lý tập trung',
    chu: 'Chọn hệ điều hành, chu kỳ thanh toán theo tháng hoặc theo năm và theo dõi toàn bộ máy chủ ảo trong một khu vực khách hàng duy nhất.',
  },
  {
    icon: 'headset',
    ten: '03. Đồng hành kỹ thuật 24/7',
    chu: 'Hạ tầng được giám sát liên tục; yêu cầu hỗ trợ kỹ thuật được tiếp nhận và xử lý để hệ thống của bạn luôn thông suốt.',
  },
];

// Chu rieng cua the nhom tren trang chu cho hai nhom goc. Nhom them sau trong /admin khong
// co o day thi the dung doan mo_ta cua nhom trong CSDL. Gia va bang thong tinh tu API.
const NHOM = {
  global: {
    hinh: 'global',
    mo: 'Cân bằng giữa hiệu năng xử lý, tốc độ đọc ghi NVMe và chi phí tối ưu — phù hợp cho đa dạng dự án web và ứng dụng.',
    y: ['Cấu hình linh hoạt, nâng cấp tài nguyên nhanh chóng', 'Ổ cứng NVMe tốc độ cao, RAM ECC ổn định'],
  },
  storage: {
    hinh: 'storage',
    mo: 'Không gian lưu trữ dung lượng lớn với cơ chế bảo vệ dữ liệu an toàn, tối ưu cho sao lưu định kỳ và kho dữ liệu doanh nghiệp.',
    y: ['Không gian lưu trữ lớn, vận hành ổn định', 'Tối ưu chi phí trên từng TB lưu trữ dài hạn'],
  },
};

// So nhom doc thanh chu o cau gioi thieu; dang tai (0) hoac nhieu hon 5 thi noi "Cac".
const SO_CHU = [null, 'Một', 'Hai', 'Ba', 'Bốn', 'Năm'];

function TheNhom({ nhom, goi, dangTai }) {
  const ma = nhom.code;
  const d = { ten: nhom.name, duong: `/vps/${ma}` };
  const n = NHOM[ma] ?? { hinh: ma, mo: nhom.mo_ta, y: [] };
  const cuaDong = goi.filter((g) => g.group_code === ma);
  const gia = giaThapNhat(cuaDong);
  const bangThong = bangThongChung(cuaDong);
  const dia = khoangDia(cuaDong);
  const nhat = ma === 'storage';

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border transition-all duration-200 hover:-translate-y-0.5 ${
        nhat ? 'border-[#CBE2F5] bg-gradient-to-br from-[#F2F8FE] to-[#E6F2FC] hover:border-[#7CC2EC]' : 'border-vien bg-white hover:border-vien-dam'
      }`}
    >
      <div className={`aspect-[16/8] w-full overflow-hidden border-b ${nhat ? 'border-[#CBE2F5] bg-[#DCEEFB]' : 'border-vien-nhat bg-[#EEF6FC]'}`}>
        <HinhMinhHoa kieu={n.hinh} />
      </div>
      <div className="flex flex-1 flex-col p-7 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h3 className="font-display text-2xl font-bold tracking-tight text-chu">{d.ten}</h3>
          {gia != null ? (
            <p className="shrink-0 whitespace-nowrap text-sm tabular-nums text-chu-nhat">
              Từ <span className="font-mono text-base font-bold text-nhan">{tien(gia)}</span>/tháng
            </p>
          ) : (
            dangTai && <span className="h-5 w-32 animate-pulse rounded bg-vien" />
          )}
        </div>
        <p className="mt-3 text-[15px] leading-relaxed text-chu-phu">{n.mo}</p>
        <ul className="mt-6 flex-1 space-y-2.5 text-sm text-chu-vua">
          {[
            ...n.y,
            dia && `Dung lượng ổ cứng ${dia} NVMe`,
            cuaDong.length > 0 && (bangThong || 'Băng thông theo từng gói'),
          ]
            .filter(Boolean)
            .map((y) => (
              <li key={y} className="flex items-start gap-2.5">
                <BieuTuong ten="check" className="mt-0.5 h-4 w-4 shrink-0 text-nhan" />
                <span>{y}</span>
              </li>
            ))}
        </ul>
        <a
          href={d.duong}
          className={`mt-7 inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
            nhat
              ? 'border border-[#B9D8F2] bg-white text-chu hover:border-nhan hover:bg-nhan hover:text-white'
              : 'bg-nhan text-white hover:bg-nhan-dam'
          }`}
        >
          <span>Khám phá {d.ten}</span>
          <BieuTuong ten="arrow-right" className="h-4 w-4" />
        </a>
      </div>
    </article>
  );
}

export default function TrangChu() {
  const { goi, loi, dangTai } = dungGoi();
  const { nhom } = dungNhom();
  const vung = dungVung();
  const bangThong = bangThongChung(goi);
  const chiaBangThong = bangThong ? tachBangThong(bangThong) : null;

  const CHI_SO = [
    { icon: 'shield-check', so: 'Uptime 99,98%', chu: 'Cam kết vận hành ổn định' },
    { icon: 'globe', so: vung.length > 0 ? `${vung.length} khu vực` : 'Đa khu vực', chu: 'Hạ tầng quốc tế đồng giá' },
    { icon: 'hard-drive', so: 'Lưu trữ linh hoạt', chu: 'Mở rộng dung lượng dễ dàng' },
    {
      icon: 'gauge',
      so: chiaBangThong?.ngan || 'Băng thông',
      chu: chiaBangThong?.giaiThich || 'Băng thông theo từng gói',
    },
  ];

  return (
    <main className="bg-white">
      <section className="relative overflow-hidden border-b border-[#E3EEF8] bg-gradient-to-b from-[#EDF5FC] via-[#F6FAFF] to-white">
        <div aria-hidden="true" className="nen-luoi pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-8 lg:pb-20 lg:pt-20">
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-4 text-sm font-semibold tracking-wide text-nhan">Hạ tầng đám mây VPS Portal</p>
            <h1
              className="text-balance font-display font-bold leading-[1.08] tracking-tight text-chu"
              style={{ fontSize: 'clamp(2.35rem, 5vw, 4.1rem)' }}
            >
              Máy chủ ảo tốc độ cao <span className="text-nhan">cho mọi hệ thống</span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-[16px] leading-relaxed text-chu-phu sm:text-[17px]">
              Giải pháp điện toán linh hoạt, ổn định và dễ dàng mở rộng — từ website cá nhân, ứng dụng web đến kho lưu trữ doanh nghiệp.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <a
                href="#danh-muc"
                className="inline-flex items-center gap-2 whitespace-nowrap rounded-xl bg-nhan px-7 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-nhan-dam"
              >
                <span>Xem danh mục dịch vụ</span>
                <BieuTuong ten="arrow-right" className="h-4 w-4" />
              </a>
              <a
                href="/dang-ky"
                className="whitespace-nowrap rounded-xl border border-[#C5DDF2] bg-white px-6 py-3.5 text-[15px] font-semibold text-chu transition-colors hover:border-[#7CC2EC] hover:text-nhan"
              >
                Tạo tài khoản
              </a>
            </div>
          </div>

          <div className="mt-12 lg:mt-14">
            <div className="h-[300px] w-full overflow-hidden rounded-3xl border border-[#CBE2F5] bg-[#E9F3FC] shadow-sm sm:h-[380px] lg:h-[430px]">
              <HinhMinhHoa kieu="hero" vung={vung} />
            </div>
          </div>

          <div className="mt-8 overflow-hidden rounded-2xl border border-vien bg-vien-nhat">
            <div className="grid gap-px [grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))]">
              {CHI_SO.map((c) => (
                <div key={c.chu} className="flex items-center gap-3.5 bg-white p-6">
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4E8F8] bg-nen-xanh text-nhan">
                    <BieuTuong ten={c.icon} className="h-5 w-5" net={1.75} />
                  </div>
                  <div>
                    <p className="font-display text-[17px] font-bold leading-tight tabular-nums text-chu">{c.so}</p>
                    <p className="mt-0.5 text-sm text-chu-nhat">{c.chu}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="danh-muc" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-20 sm:px-8">
        <div className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-sm font-medium text-nhan">Danh mục dịch vụ</p>
            <h2 className="mt-1.5 text-balance font-display text-3xl font-bold tracking-tight text-chu sm:text-[34px]">
              Chọn dòng máy chủ phù hợp nhu cầu
            </h2>
          </div>
          <p className="max-w-md text-[15px] leading-relaxed text-chu-phu">
            {SO_CHU[nhom.length] ?? 'Các'} nhóm sản phẩm được tối ưu riêng biệt, đồng giá giữa các khu vực máy chủ quốc tế.
          </p>
        </div>
        <div className="grid items-stretch gap-7 [grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))]">
          {nhom.map((n) => (
            <TheNhom key={n.code} nhom={n} goi={goi} dangTai={dangTai} />
          ))}
        </div>
      </section>

      <KhoiGoi goi={goi} nhom={nhom} vung={vung} loi={loi} dangTai={dangTai} />

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-sm font-medium text-nhan">Vì sao chọn VPS Portal</p>
            <h2 className="mt-2 text-balance font-display text-3xl font-bold leading-[1.18] tracking-tight text-chu sm:text-[34px]">
              Thiết kế đơn giản, vận hành tin cậy mỗi ngày
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-chu-phu">
              Chúng tôi tập trung vào độ ổn định thực tế của phần cứng, giá minh bạch theo tiền Việt và trải nghiệm quản lý gọn gàng cho người dùng.
            </p>
            <a href="/gioi-thieu" className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-nhan transition-colors hover:text-nhan-dam">
              Tìm hiểu thêm về VPS Portal
              <BieuTuong ten="arrow-right" className="h-4 w-4" />
            </a>
          </div>
          <div className="divide-y divide-vien border-y border-vien lg:col-span-7">
            {LY_DO.map((l) => (
              <div key={l.ten} className="flex items-start gap-5 py-7">
                <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D4E8F8] bg-nen-xanh text-nhan">
                  <BieuTuong ten={l.icon} className="h-5 w-5" net={1.75} />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-chu">{l.ten}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-chu-phu">{l.chu}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-gradient-to-r from-[#0B2D6B] via-[#074299] to-nhan px-7 py-14 text-white sm:px-14 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2 className="text-balance font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Sẵn sàng triển khai máy chủ ảo cùng VPS Portal?
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-[#DCEEFB]">
              Tạo tài khoản miễn phí để chọn cấu hình phù hợp và quản lý dịch vụ tập trung mọi lúc.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <a href="/dang-ky" className="whitespace-nowrap rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#0B2D6B] transition-colors hover:bg-nen-xanh">
              Tạo tài khoản miễn phí
            </a>
            <a href="/gioi-thieu#lien-he" className="whitespace-nowrap rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/20">
              Liên hệ tư vấn
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
