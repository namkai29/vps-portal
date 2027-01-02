'use client';
// Lop canh cua khu quan tri. Day la hang rao TIEN LOI, khong phai hang rao that: chan that
// nam o may chu (authMw + roleMw('admin') tren ca nhanh /api/admin). Bo tep nay di thi
// nguoi la van khong doc duoc mot dong du lieu nao.
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { dungNguoiDung } from '../../_phan/phien';

export default function Canh({ children }) {
  const nguoi = dungNguoiDung(); // undefined = dang hoi, null = chua dang nhap
  const router = useRouter();
  const duQuyen = Boolean(nguoi) && nguoi.role === 'admin';

  useEffect(() => {
    if (nguoi === undefined) return;
    if (!duQuyen) router.replace('/admin/dang-nhap');
  }, [nguoi, duQuyen, router]);

  if (nguoi === undefined) {
    return <p className="p-10 text-sm text-chu-phu">Đang kiểm quyền…</p>;
  }
  if (!duQuyen) {
    return <p className="p-10 text-sm text-chu-phu">Đang chuyển tới trang đăng nhập quản trị…</p>;
  }
  return children(nguoi);
}
