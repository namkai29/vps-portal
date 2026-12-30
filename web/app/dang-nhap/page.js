'use client';
// Trang dang nhap: noi thang vao API that, khong co du lieu gia.
// Giai doan 2 chi thay LOP AO (className) — phan logic ben duoi giu nguyen tung dong.
import { useState } from 'react';
import { api, luuPhien } from '../../lib/api';
import BieuTuong from '../_phan/BieuTuong';
import KhungXacThuc, { LOP_NHAN, LOP_NUT, LOP_O, NutGoogle } from '../_phan/KhungXacThuc';
import OMatKhau from '../_phan/OMatKhau';

export default function DangNhap() {
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [loi, setLoi] = useState('');
  const [ai, setAi] = useState(null);
  const [dangGui, setDangGui] = useState(false);

  async function guiForm(e) {
    e.preventDefault();
    if (dangGui) return; // chan bam hai lan: moi lan bam la mot luot trong quota 10/phut
    setLoi('');
    setDangGui(true);
    try {
      const phien = await api.post('/api/auth/login', { email, password: matKhau });
      luuPhien({ accessToken: phien.accessToken, refreshToken: phien.refreshToken });
      // Goi /me ngay sau do: chung minh token vua nhan DUNG dung duoc that, chu khong chi
      // tin vao cau tra loi cua /login.
      const { user } = await api.get('/api/auth/me');
      setAi(user);
    } catch (err) {
      // err.message la cau tieng Viet may chu tra ve, ke ca cau "Doi N giay" khi bi chan.
      setLoi(err.message);
    } finally {
      setDangGui(false);
    }
  }

  if (ai) {
    return (
      <KhungXacThuc>
        <p className="text-sm font-medium text-nhan">Đăng nhập thành công</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-chu">Xin chào {ai.fullName}</h1>
        <dl className="mt-7 space-y-3 border-t border-vien-nhat pt-5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-chu-nhat">Email</dt>
            <dd className="font-mono text-chu">{ai.email}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-chu-nhat">Vai trò</dt>
            <dd className="font-mono font-semibold text-chu">{ai.role}</dd>
          </div>
        </dl>
        <p className="mt-6 text-sm leading-relaxed text-chu-phu">
          Đăng nhập thành công: trình duyệt → Next.js → API → MySQL đã chạy thông.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="/vps-global" className="rounded-lg bg-nhan px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-nhan-dam">
            Chọn gói VPS
          </a>
          <a href="/" className="rounded-lg border border-vien-o bg-white px-5 py-2.5 text-sm font-semibold text-chu transition-colors hover:border-vien-dam">
            Về trang chủ
          </a>
        </div>
      </KhungXacThuc>
    );
  }

  return (
    <KhungXacThuc>
      <h1 className="font-display text-3xl font-bold tracking-tight text-chu">Đăng nhập</h1>

      <form onSubmit={guiForm} className="mt-7 space-y-5">
        <div>
          <label htmlFor="login-email" className={LOP_NHAN}>Email</label>
          <input
            id="login-email"
            type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@example.com" autoComplete="username" required
            className={LOP_O}
          />
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="login-password" className="block text-sm font-medium text-chu">Mật khẩu</label>
            <span title="Đang dựng" aria-disabled="true" className="cursor-not-allowed text-xs font-medium text-nhan opacity-50">
              Quên mật khẩu?
            </span>
          </div>
          <OMatKhau
            id="login-password"
            value={matKhau} onChange={(e) => setMatKhau(e.target.value)}
            placeholder="Nhập mật khẩu" autoComplete="current-password"
          />
        </div>
        {loi && <p className="text-sm text-red-700">{loi}</p>}
        <button type="submit" disabled={dangGui} className={LOP_NUT}>
          {dangGui ? 'Đang gửi...' : 'Đăng nhập'}
        </button>
        <NutGoogle chu="Đăng nhập bằng Google" />
      </form>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-vien-nhat pt-5 text-sm">
        <span className="text-chu-phu">Chưa có tài khoản?</span>
        <a href="/dang-ky" className="inline-flex items-center gap-1.5 font-semibold text-nhan transition-colors hover:text-nhan-dam">
          Đăng ký
          <BieuTuong ten="arrow-right" className="h-4 w-4" />
        </a>
      </div>
    </KhungXacThuc>
  );
}
