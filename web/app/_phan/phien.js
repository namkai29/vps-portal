'use client';
// Biet nguoi dang xem la ai. Khong co token thi khong goi API gi ca (khach vang lai).
// Co token thi hoi /api/auth/me: token het han hoac bi thu hoi thi coi nhu chua dang nhap.
// Token lay o khoa nao la do lib/api quyet dinh theo duong dan (khach / quan tri).
import { useEffect, useState } from 'react';
import { api, layRefreshToken, layToken, xoaPhien } from '../../lib/api';

export function dungNguoiDung() {
  // undefined = dang hoi, null = chua dang nhap, object = nguoi dung
  const [nguoi, setNguoi] = useState(undefined);

  useEffect(() => {
    if (!layToken()) {
      setNguoi(null);
      return;
    }
    let conDung = true;
    api
      .get('/api/auth/me')
      .then((d) => conDung && setNguoi(d.user ?? null))
      .catch(() => conDung && setNguoi(null));
    return () => {
      conDung = false;
    };
  }, []);

  return nguoi;
}

// Dang xuat: bao may chu thu hoi refresh token roi moi xoa phien o trinh duyet.
// May chu loi thi van xoa phien o day — nguoi dung bam dang xuat la phai ra.
// `dich` la cho di sau khi ra: khach ve trang chu, quan tri ve man dang nhap quan tri.
export async function dangXuat(dich = '/') {
  const refreshToken = layRefreshToken();
  try {
    if (refreshToken) await api.post('/api/auth/logout', { refreshToken });
  } catch {
    // bo qua: phien o trinh duyet van bi xoa ngay ben duoi
  }
  xoaPhien();
  window.location.href = dich;
}
