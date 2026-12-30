// Khung chung cua trang dang nhap / dang ky theo mau: khong co dau trang, the hai cot
// (ben trai la logo, ben phai la form), lien ket ve trang chu o goc tren.
import BieuTuong, { Logo } from './BieuTuong';

export default function KhungXacThuc({ children }) {
  return (
    <main className="flex min-h-screen flex-col bg-gradient-to-b from-nen-nhat to-white">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-end px-5 pb-2 pt-6 sm:px-8">
        <a href="/" className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-medium text-chu transition-colors hover:text-nhan">
          <span>VPS Portal website</span>
          <BieuTuong ten="arrow-up-right" className="h-4 w-4" />
        </a>
      </div>
      <div className="flex flex-1 items-center justify-center px-5 pb-12 pt-4 sm:px-8">
        <div className="w-full max-w-5xl">
          <div className="grid items-stretch overflow-hidden rounded-2xl border border-vien bg-white shadow-sm lg:grid-cols-12">
            <div className="relative hidden min-h-[460px] items-center justify-center border-r border-vien bg-[#F0F7FD] p-10 lg:col-span-5 lg:flex">
              <p className="absolute left-8 top-7 text-sm font-medium text-nhan">Ukraine · Hà Lan</p>
              <a href="/" aria-label="VPS Portal - Về trang chủ">
                <Logo co="lon" id="logo-xac-thuc" />
              </a>
            </div>
            <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-7 lg:p-12">
              <div className="mx-auto w-full max-w-md">{children}</div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

// Lop dung chung cho o nhap va nut cua hai form
export const LOP_O = 'w-full rounded-lg border border-vien-o bg-white px-4 py-2.5 text-sm text-chu placeholder:text-chu-mo focus:border-nhan focus:outline-none';
export const LOP_NHAN = 'mb-1.5 block text-sm font-medium text-chu';
export const LOP_NUT = 'w-full cursor-pointer rounded-lg bg-nhan py-3 text-sm font-semibold text-white transition-colors hover:bg-nhan-dam disabled:cursor-not-allowed disabled:opacity-60';

// Dai "hoac" + nut Google (chua co dang nhap Google -> mo, khong bam duoc)
export function NutGoogle({ chu }) {
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="h-px flex-1 bg-vien-nhat" aria-hidden="true" />
        <span className="text-xs text-chu-nhat">hoặc</span>
        <span className="h-px flex-1 bg-vien-nhat" aria-hidden="true" />
      </div>
      <button
        type="button"
        disabled
        title="Đang dựng"
        className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2.5 rounded-lg border border-vien-o bg-white px-4 py-2.5 text-sm font-medium text-chu opacity-50"
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        <span>{chu}</span>
      </button>
    </>
  );
}
