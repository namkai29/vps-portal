'use client';
// Dang nhap khu quan tri. Rieng hoan toan voi /dang-nhap cua khach: KHONG dang ky,
// KHONG dang nhap bang Google, KHONG quen mat khau — va luu token o khoa phien rieng
// (lib/api chon khoa theo duong dan '/admin').
import { useState } from 'react';
import { api, luuPhien } from '../../../lib/api';
import BieuTuong, { DauHieu } from '../../_phan/BieuTuong';
import OMatKhau from '../../_phan/OMatKhau';

export default function DangNhapQuanTri() {
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);

  async function guiForm(e) {
    e.preventDefault();
    if (dangGui) return; // chan bam hai lan: moi lan bam la mot luot trong quota 10/phut
    setLoi('');
    setDangGui(true);
    try {
      const phien = await api.post('/api/auth/login', { email, password: matKhau });
      if (phien.user?.role !== 'admin') {
        // Tai khoan that nhung khong phai quan tri: THU HOI ngay cap token vua cap roi bao
        // loi. Khong luu phien, nen trinh duyet khong giu lai gi.
        try {
          await api.post('/api/auth/logout', { refreshToken: phien.refreshToken });
        } catch {
          // khong thu hoi duoc thi token van tu het han; van bao loi nhu thuong
        }
        setLoi('Tài khoản này không có quyền quản trị');
        return;
      }
      luuPhien({ accessToken: phien.accessToken, refreshToken: phien.refreshToken });
      window.location.href = '/admin';
    } catch (err) {
      // err.message la cau tieng Viet may chu tra ve, ke ca cau "Doi N giay" khi bi chan.
      setLoi(err.message);
    } finally {
      setDangGui(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-toi px-5 py-12">
      <div className="w-full max-w-[400px]">
        <div className="mb-7 flex flex-col items-center gap-3">
          <DauHieu id="logo-dn-quan-tri" className="h-14 w-14" />
          <p className="font-display text-xl font-bold tracking-tight text-white">
            VPS Portal <span className="text-nhan-sang">Admin</span>
          </p>
        </div>

        <div className="rounded-2xl bg-white p-7 shadow-xl sm:p-8">
          <h1 className="font-display text-2xl font-bold tracking-tight text-chu">Đăng nhập quản trị</h1>
          <p className="mt-1.5 text-sm text-chu-phu">Khu vực nội bộ. Tài khoản do quản trị viên cấp.</p>

          <form onSubmit={guiForm} className="mt-6 space-y-5">
            <div>
              <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-chu">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="quantri@vpsportal.local"
                autoComplete="username"
                required
                className="w-full rounded-lg border border-vien-o bg-white px-4 py-2.5 text-sm text-chu placeholder:text-chu-mo focus:border-nhan focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-chu">
                Mật khẩu
              </label>
              <OMatKhau
                id="admin-password"
                value={matKhau}
                onChange={(e) => setMatKhau(e.target.value)}
                placeholder="Nhập mật khẩu"
                autoComplete="current-password"
              />
            </div>
            {loi && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {loi}
              </p>
            )}
            <button
              type="submit"
              disabled={dangGui}
              className="w-full cursor-pointer rounded-lg bg-nhan py-3 text-sm font-semibold text-white transition-colors hover:bg-nhan-dam disabled:cursor-not-allowed disabled:opacity-60"
            >
              {dangGui ? 'Đang gửi...' : 'Đăng nhập'}
            </button>
          </form>
        </div>

        <a
          href="/"
          className="mt-6 inline-flex w-full items-center justify-center gap-1.5 text-sm font-medium text-white/70 transition-colors hover:text-white"
        >
          <BieuTuong ten="arrow-left" className="h-4 w-4" />
          Về trang bán hàng
        </a>
      </div>
    </main>
  );
}
