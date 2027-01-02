'use client';
// Lop canh cua khu khach. Day la hang rao TIEN LOI, khong phai hang rao that: chan that nam
// o may chu (authMw tren moi API cua khach). Bo tep nay di thi nguoi la van khong doc duoc
// mot dong du lieu nao. Khac voi khu quan tri: o day chi hoi CO PHIEN HAY KHONG, khong hoi vai.
import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { dungNguoiDung } from '../../_phan/phien';

export default function Canh({ children }) {
  const nguoi = dungNguoiDung(); // undefined = dang hoi, null = chua dang nhap
  const duong = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (nguoi === undefined) return;
    // Nho cho dang dinh vao de dang nhap xong tra khach ve dung cho do.
    if (!nguoi) router.replace(`/dang-nhap?tiep=${encodeURIComponent(duong)}`);
  }, [nguoi, duong, router]);

  if (nguoi === undefined) {
    return <p className="p-10 text-sm text-chu-phu">Đang kiểm phiên…</p>;
  }
  if (!nguoi) {
    return <p className="p-10 text-sm text-chu-phu">Đang chuyển tới trang đăng nhập…</p>;
  }
  return children(nguoi);
}
