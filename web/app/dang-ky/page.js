'use client';
// Trang dang ky: noi thang POST /api/auth/register. Dang ky xong dang nhap luon bang
// chinh email / mat khau vua tao de co phien, roi hoi /me de chac token dung duoc that.
import { useState } from 'react';
import { api, luuPhien } from '../../lib/api';
import BieuTuong from '../_phan/BieuTuong';
import KhungXacThuc, { LOP_NHAN, LOP_NUT, LOP_O, NutGoogle } from '../_phan/KhungXacThuc';
import OMatKhau from '../_phan/OMatKhau';

// Cung luat voi may chu (auth.controller.js) de bao loi ngay, khong phai doi goi API.
const MAT_KHAU_TOI_THIEU = 8;

export default function DangKy() {
  const [hoTen, setHoTen] = useState('');
  const [dienThoai, setDienThoai] = useState('');
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [xacNhan, setXacNhan] = useState('');
  const [dongY, setDongY] = useState(false);
  const [loi, setLoi] = useState('');
  const [dangGui, setDangGui] = useState(false);
  const [nguoi, setNguoi] = useState(null);

  async function guiForm(e) {
    e.preventDefault();
    if (dangGui) return;
    setLoi('');
    if (matKhau.length < MAT_KHAU_TOI_THIEU) return setLoi(`Mật khẩu phải từ ${MAT_KHAU_TOI_THIEU} ký tự trở lên`);
    if (matKhau !== xacNhan) return setLoi('Mật khẩu xác nhận không khớp');
    if (!dongY) return setLoi('Bạn cần đồng ý với điều khoản dịch vụ để tạo tài khoản');

    setDangGui(true);
    try {
      await api.post('/api/auth/register', {
        fullName: hoTen,
        phone: dienThoai,
        email,
        password: matKhau,
      });
      const phien = await api.post('/api/auth/login', { email, password: matKhau });
      luuPhien({ accessToken: phien.accessToken, refreshToken: phien.refreshToken });
      const { user } = await api.get('/api/auth/me');
      setNguoi(user);
    } catch (err) {
      // Cau may chu tra ve: email trung (409), sai dinh dang (400), qua nhieu luot (429)...
      setLoi(err.message);
    } finally {
      setDangGui(false);
    }
  }

  if (nguoi) {
    return (
      <KhungXacThuc>
        <p className="text-sm font-medium text-nhan">Tạo tài khoản thành công</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-chu">Chào mừng {nguoi.fullName}</h1>
        <dl className="mt-7 space-y-3 border-t border-vien-nhat pt-5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-chu-nhat">Email</dt>
            <dd className="font-mono text-chu">{nguoi.email}</dd>
          </div>
          {nguoi.phone && (
            <div className="flex justify-between gap-3">
              <dt className="text-chu-nhat">Số điện thoại</dt>
              <dd className="font-mono text-chu">{nguoi.phone}</dd>
            </div>
          )}
        </dl>
        <p className="mt-6 text-sm leading-relaxed text-chu-phu">
          Tài khoản đã được tạo và đăng nhập. Hãy chọn một gói VPS phù hợp để bắt đầu.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href="/vps-global" className="rounded-lg bg-nhan px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-nhan-dam">
            Xem VPS Global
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
      <h1 className="font-display text-3xl font-bold tracking-tight text-chu">Đăng ký</h1>

      <form onSubmit={guiForm} className="mt-7 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="reg-fullname" className={LOP_NHAN}>Họ và tên</label>
            <input
              id="reg-fullname" type="text" value={hoTen} onChange={(e) => setHoTen(e.target.value)}
              placeholder="Trần Hoàng Nam" autoComplete="name" required minLength={2} maxLength={150}
              className={LOP_O}
            />
          </div>
          <div>
            <label htmlFor="reg-phone" className={LOP_NHAN}>Số điện thoại</label>
            <input
              id="reg-phone" type="tel" value={dienThoai} onChange={(e) => setDienThoai(e.target.value)}
              placeholder="0912 345 678" autoComplete="tel"
              className={`${LOP_O} tabular-nums`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="reg-email" className={LOP_NHAN}>Email</label>
          <input
            id="reg-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@example.com" autoComplete="email" required maxLength={190}
            className={LOP_O}
          />
        </div>
        <div>
          <label htmlFor="reg-password" className={LOP_NHAN}>Mật khẩu</label>
          <OMatKhau
            id="reg-password" value={matKhau} onChange={(e) => setMatKhau(e.target.value)}
            placeholder={`Tối thiểu ${MAT_KHAU_TOI_THIEU} ký tự`} autoComplete="new-password"
          />
        </div>
        <div>
          <label htmlFor="reg-confirm-password" className={LOP_NHAN}>Xác nhận mật khẩu</label>
          <input
            id="reg-confirm-password" type="password" value={xacNhan} onChange={(e) => setXacNhan(e.target.value)}
            placeholder="Nhập lại mật khẩu" autoComplete="new-password" required
            className={LOP_O}
          />
        </div>
        <label className="flex cursor-pointer select-none items-start gap-2.5 pt-0.5 text-xs text-chu-phu">
          <input
            type="checkbox" checked={dongY} onChange={(e) => setDongY(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-nhan"
          />
          <span>Tôi đồng ý với điều khoản dịch vụ và chính sách bảo mật của VPS Portal.</span>
        </label>
        {loi && <p className="text-sm text-red-700">{loi}</p>}
        <button type="submit" disabled={dangGui} className={LOP_NUT}>
          {dangGui ? 'Đang gửi...' : 'Đăng ký'}
        </button>
        <NutGoogle chu="Đăng ký bằng Google" />
      </form>

      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-vien-nhat pt-5 text-sm">
        <span className="text-chu-phu">Đã có tài khoản?</span>
        <a href="/dang-nhap" className="inline-flex items-center gap-1.5 font-semibold text-nhan transition-colors hover:text-nhan-dam">
          <BieuTuong ten="arrow-left" className="h-4 w-4" />
          Đăng nhập
        </a>
      </div>
    </KhungXacThuc>
  );
}
