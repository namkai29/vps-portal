'use client';
// Trang gioi thieu theo mau. Chu la noi dung tinh; ba con so dau trang va danh sach trung tam
// du lieu doc tu API (khong dat so lieu "VPS dang van hanh" nhu mau vi CSDL chua co).
// Form tu van chua co API nhan -> de san nhung khong gui duoc.
import HinhMinhHoa from '../_phan/HinhMinhHoa';
import { dungGoi, dungVung } from '../_phan/duLieu';

const NGUYEN_TAC = [
  {
    ten: 'Ổn định và tin cậy hàng đầu',
    chu: 'Mọi dịch vụ được giám sát liên tục, ưu tiên tính liên tục và khả năng vận hành bền bỉ để hệ thống của khách hàng luôn hoạt động thông suốt.',
  },
  {
    ten: 'Minh bạch thông số và chi phí',
    chu: 'Thông tin cấu hình, băng thông và giá cước được công bố rõ ràng ngay từ đầu, cam kết không phát sinh chi phí ẩn trong quá trình sử dụng.',
  },
  {
    ten: 'Hạ tầng linh hoạt, dễ mở rộng',
    chu: 'Hệ thống trung tâm dữ liệu đặt tại nhiều khu vực với nguồn điện và mạng dự phòng, giúp khách hàng dễ dàng lựa chọn và nâng cấp khi cần.',
  },
  {
    ten: 'Hỗ trợ kỹ thuật trực tiếp 24/7',
    chu: 'Khi gửi yêu cầu hỗ trợ, khách hàng trao đổi thẳng với đội ngũ vận hành để được tư vấn và xử lý kịp thời, không qua nhiều tầng trả lời tự động.',
  },
];

// Mo ta chi tiet tung trung tam du lieu, tra theo ma vung. Vung moi chua co mo ta van hien ten.
const MO_TA_VUNG = {
  kiev: {
    tieuDe: 'Khu dữ liệu Tier III · Kyiv',
    dong: [
      ['Độ trễ tiêu biểu', 'Kết nối ổn định khu vực Đông Âu & quốc tế'],
      ['Kết nối mạng', 'Kết nối trực tiếp UA-IX, tuyến quang dự phòng qua Ba Lan & Đức'],
    ],
  },
  nl01: {
    tieuDe: 'Khu dữ liệu Tier III · Amsterdam',
    dong: [
      ['Độ trễ tiêu biểu', 'Độ trễ 6–18 ms toàn khu vực Tây Âu'],
      ['Kết nối mạng', 'Kết nối trực tiếp AMS-IX, DE-CIX Frankfurt & tuyến xuyên Đại Tây Dương'],
    ],
  },
};

const LOP_O = 'w-full rounded-lg border border-vien-o bg-white px-3.5 py-2.5 text-sm text-chu placeholder:text-chu-mo focus:border-nhan focus:outline-none disabled:cursor-not-allowed';

export default function GioiThieu() {
  const { goi } = dungGoi();
  const vung = dungVung();

  const SO_LIEU = [
    { so: '2026', chu: 'Năm ra đời' },
    { so: vung.length > 0 ? String(vung.length) : '—', chu: 'Trung tâm dữ liệu' },
    { so: goi.length > 0 ? String(goi.length) : '—', chu: 'Gói VPS đang bán' },
  ];

  return (
    <main className="bg-white">
      <section className="border-b border-vien-nhat bg-gradient-to-b from-nen-nhat to-white">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
          <div className="grid items-stretch gap-10 lg:grid-cols-12">
            <div className="flex flex-col justify-center lg:col-span-6">
              <p className="text-sm font-medium text-nhan">Về VPS Portal</p>
              <h1 className="mt-2 text-balance font-display font-bold leading-[1.15] tracking-tight text-chu" style={{ fontSize: 'clamp(2rem, 3.4vw, 3rem)' }}>
                Xây dựng hạ tầng máy chủ ảo bền bỉ cho mọi nhu cầu
              </h1>
              <p className="mt-5 text-[16px] leading-relaxed text-chu-phu">
                Ra đời với mục tiêu đơn giản hóa việc thuê máy chủ ảo châu Âu, VPS Portal tập trung vào hai nhóm dịch vụ cốt lõi: VPS Global đa dạng cấu hình và VPS Storage dung lượng lớn dành cho doanh nghiệp tại Ukraine và Hà Lan.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-6 border-t border-vien pt-6">
                {SO_LIEU.map((s) => (
                  <div key={s.chu}>
                    <p className="font-mono text-2xl font-semibold tabular-nums text-chu">{s.so}</p>
                    <p className="mt-1 text-xs text-chu-nhat">{s.chu}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-vien bg-[#EEF6FC] lg:aspect-auto lg:h-full lg:min-h-[360px]">
                <HinhMinhHoa kieu="doi-ngu" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mb-12 max-w-xl">
          <h2 className="font-display text-3xl font-bold tracking-tight text-chu">Nguyên tắc vận hành</h2>
          <p className="mt-3 text-[15px] text-chu-phu">
            Bốn cam kết xuyên suốt trong cách chúng tôi chọn mua phần cứng, định giá và phục vụ khách hàng.
          </p>
        </div>
        <div className="grid gap-x-12 gap-y-10 md:grid-cols-2">
          {NGUYEN_TAC.map((n, i) => (
            <div key={n.ten} className="border-t border-vien pt-6">
              <h3 className="font-display text-lg font-bold text-chu">
                <span className="mr-2 font-mono text-nhan">{String(i + 1).padStart(2, '0')}.</span>
                {n.ten}
              </h3>
              <p className="mt-2.5 text-[15px] leading-relaxed text-chu-phu">{n.chu}</p>
            </div>
          ))}
        </div>
      </section>

      {vung.length > 0 && (
        <section className="border-y border-vien-nhat bg-nen-nhat py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="mb-12 max-w-xl">
              <h2 className="font-display text-3xl font-bold tracking-tight text-chu">Hệ thống trung tâm dữ liệu</h2>
              <p className="mt-3 text-[15px] text-chu-phu">
                {vung.length} trung tâm dữ liệu tại {vung.map((v) => v.name).join(' và ')} sẵn sàng phục vụ cả VPS Global và VPS Storage.
              </p>
            </div>
            <div className="grid gap-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))]">
              {vung.map((v) => {
                const m = MO_TA_VUNG[v.code];
                return (
                  <article key={v.id} className="flex flex-col rounded-2xl border border-vien bg-white p-7">
                    <p className="text-xs font-medium text-nhan">{v.name}</p>
                    <h3 className="mt-2 font-display text-xl font-bold text-chu">{m?.tieuDe ?? `Trung tâm dữ liệu · ${v.name}`}</h3>
                    {m && (
                      <dl className="mt-5 flex-1 space-y-3 text-sm text-chu-phu">
                        {m.dong.map(([ten, chu]) => (
                          <div key={ten}>
                            <dt className="text-xs text-chu-nhat">{ten}</dt>
                            <dd className="mt-0.5">{chu}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section id="lien-he" className="mx-auto max-w-7xl scroll-mt-28 px-5 py-20 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="text-balance font-display text-3xl font-bold tracking-tight text-chu">Cần tư vấn cấu hình VPS riêng?</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-chu-phu">
              Hãy mô tả lượng truy cập dự kiến hoặc ứng dụng bạn đang chạy. Đội ngũ VPS Portal sẽ đề xuất gói VPS phù hợp và tối ưu chi phí nhất.
            </p>
            <p className="mt-8 text-sm text-chu-nhat">
              Kênh tiếp nhận yêu cầu tư vấn đang được dựng và sẽ mở cùng khu vực khách hàng.
            </p>
          </div>
          <div className="lg:col-span-7">
            <form className="space-y-5 rounded-2xl border border-vien bg-nen-nhat p-6 sm:p-8" onSubmit={(e) => e.preventDefault()} title="Đang dựng">
              <fieldset disabled className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="lh-ten" className="mb-1.5 block text-sm font-medium text-chu">Họ và tên</label>
                    <input id="lh-ten" type="text" placeholder="Nguyễn Văn Minh" className={LOP_O} />
                  </div>
                  <div>
                    <label htmlFor="lh-email" className="mb-1.5 block text-sm font-medium text-chu">Địa chỉ email</label>
                    <input id="lh-email" type="email" placeholder="ban@congty.vn" className={LOP_O} />
                  </div>
                </div>
                <div>
                  <label htmlFor="lh-chu-de" className="mb-1.5 block text-sm font-medium text-chu">Chủ đề cần hỗ trợ</label>
                  <select id="lh-chu-de" className={LOP_O}>
                    <option>Tư vấn chọn cấu hình VPS</option>
                    <option>Chuyển dữ liệu từ nhà cung cấp khác</option>
                    <option>Báo giá cụm VPS doanh nghiệp</option>
                    <option>Hỗ trợ kỹ thuật</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="lh-noi-dung" className="mb-1.5 block text-sm font-medium text-chu">Nội dung</label>
                  <textarea id="lh-noi-dung" rows={4} placeholder="Chia sẻ nhu cầu RAM/CPU, hệ điều hành hoặc khu vực bạn quan tâm..." className={`${LOP_O} resize-y`} />
                </div>
                <button type="submit" title="Đang dựng" className="cursor-not-allowed rounded-lg bg-nhan px-6 py-3 text-sm font-semibold text-white opacity-50">
                  Gửi yêu cầu tư vấn
                </button>
              </fieldset>
            </form>
          </div>
        </div>
      </section>
    </main>
  );
}
