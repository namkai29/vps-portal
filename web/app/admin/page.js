'use client';
// Tong quan: bon so dem doc thang tu CSDL qua GET /api/admin/tong-quan. Bang nao con rong
// thi o do hien 0 — khong co so mau, khong co bieu do gia.
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import BieuTuong from '../_phan/BieuTuong';
import DauTrang from './_phan/DauTrang';

const THE = [
  { khoa: 'khachHang', ten: 'Khách hàng', chuThich: 'Tài khoản vai trò customer', bieuTuong: 'users', duong: '/admin/khach-hang' },
  { khoa: 'vmDangChay', ten: 'VPS đang chạy', chuThich: 'Máy ảo trạng thái running', bieuTuong: 'server', duong: '/admin/may-chu-ao' },
  { khoa: 'donChoXuLy', ten: 'Đơn chờ xử lý', chuThich: 'Đơn trạng thái pending', bieuTuong: 'file-text', duong: '/admin/don-hang' },
  { khoa: 'hoaDonChuaTra', ten: 'Hoá đơn chưa trả', chuThich: 'Chưa trả hoặc quá hạn', bieuTuong: 'credit-card', duong: '/admin/hoa-don' },
];

export default function TongQuan() {
  const [so, setSo] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api
      .get('/api/admin/tong-quan')
      .then(setSo)
      .catch((e) => setLoi(e.message));
  }, []);

  return (
    <>
      <DauTrang
        tieuDe="Tổng quan"
        moTa="Số liệu đếm thẳng từ cơ sở dữ liệu. Biểu đồ doanh thu dựng cùng đợt làm màn Hoá đơn."
      />

      {loi && (
        <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {loi}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {THE.map((t) => (
          <a
            key={t.khoa}
            href={t.duong}
            className="rounded-2xl border border-vien bg-white p-5 transition-colors hover:border-vien-dam"
          >
            <div className="flex items-center gap-2.5 text-chu-phu">
              <BieuTuong ten={t.bieuTuong} className="h-[18px] w-[18px] text-nhan" />
              <span className="text-sm font-medium">{t.ten}</span>
            </div>
            <p className="mt-3 font-mono text-[30px] font-bold leading-none text-chu">
              {so ? so[t.khoa] : '—'}
            </p>
            <p className="mt-2 text-[13px] text-chu-nhat">{t.chuThich}</p>
          </a>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border border-vien bg-white p-6">
        <h2 className="font-display text-lg font-bold text-chu">Đang chạy thật</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-chu-phu">
          Hiện mới có màn <a href="/admin/danh-muc" className="font-semibold text-nhan hover:text-nhan-dam">Danh mục</a>{' '}
          làm việc với dữ liệu — sửa giá, bật tắt gói, vùng và hệ điều hành. Các màn còn lại dựng
          dần theo lộ trình: Khách hàng → Đơn hàng → Hoá đơn → Máy chủ ảo.
        </p>
      </section>
    </>
  );
}
