'use client';
// Trang dang nhap: noi thang vao API that, khong co du lieu gia.
// Hinh thuc o day la KHUNG TAM (style noi tuyen) — se dung lai theo template o giai doan 2.
// Phan logic ben duoi la hang that: giu nguyen khi thay giao dien.
import { useState } from 'react';
import { api, luuPhien } from '../../lib/api';

const o = {
  khung: { padding: 40, maxWidth: 380, margin: '0 auto', fontFamily: 'system-ui, sans-serif' },
  o: { width: '100%', padding: 10, marginBottom: 10, fontSize: 15, boxSizing: 'border-box' },
  nut: { width: '100%', padding: 10, fontSize: 15, cursor: 'pointer' },
  loi: { color: '#b00020', marginTop: 12 },
};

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
      <main style={o.khung}>
        <h1>Xin chao {ai.fullName}</h1>
        <p>Email: {ai.email}</p>
        <p>Vai tro: <b>{ai.role}</b></p>
        <p style={{ color: '#616e7c' }}>
          Dang nhap thanh cong: trinh duyet -&gt; Next.js -&gt; API -&gt; MySQL da chay thong.
        </p>
      </main>
    );
  }

  return (
    <main style={o.khung}>
      <h1>Dang nhap</h1>
      <form onSubmit={guiForm}>
        <input
          type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="Email" autoComplete="username" required style={o.o}
        />
        <input
          type="password" value={matKhau} onChange={(e) => setMatKhau(e.target.value)}
          placeholder="Mat khau" autoComplete="current-password" required style={o.o}
        />
        <button type="submit" disabled={dangGui} style={o.nut}>
          {dangGui ? 'Dang gui...' : 'Dang nhap'}
        </button>
      </form>
      {loi && <p style={o.loi}>{loi}</p>}
    </main>
  );
}
