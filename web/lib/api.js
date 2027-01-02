'use client';

// Mot cho duy nhat goi API. Moi trang deu di qua day, khong tu goi fetch.
// HAI PHIEN TACH HAN: khu quan tri va trang khach giu token o hai khoa khac nhau, nen
// dang nhap ben nay khong de len ben kia tren cung mot trinh duyet.
const KHOA_KHACH = 'vps_portal_phien';
const KHOA_QUAN_TRI = 'vps_portal_phien_admin';

// Chon khoa theo duong dang xem. Doc o day MOT CHO, nen moi loi goi api.* tu di dung khoa
// ma khong trang nao phai tu nho minh dang o khu nao.
export function khoaPhien() {
  if (typeof window === 'undefined') return KHOA_KHACH;
  return window.location.pathname.startsWith('/admin') ? KHOA_QUAN_TRI : KHOA_KHACH;
}

export function luuPhien(phien) {
  localStorage.setItem(khoaPhien(), JSON.stringify(phien));
}

export function layToken() {
  try {
    return JSON.parse(localStorage.getItem(khoaPhien()) ?? '{}').accessToken ?? null;
  } catch {
    return null;
  }
}

export function layRefreshToken() {
  try {
    return JSON.parse(localStorage.getItem(khoaPhien()) ?? '{}').refreshToken ?? null;
  } catch {
    return null;
  }
}

export function xoaPhien() {
  localStorage.removeItem(khoaPhien());
}

async function goi(duong, tuyChon = {}) {
  const token = layToken();
  const res = await fetch(duong, {
    ...tuyChon,
    headers: {
      'content-type': 'application/json',
      ...(token ? { authorization: `Bearer ${token}` } : {}),
      ...(tuyChon.headers ?? {}),
    },
  });
  const duLieu = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(duLieu.error ?? `Loi ${res.status}`);
  return duLieu;
}

export const api = {
  get: (duong) => goi(duong),
  post: (duong, body) => goi(duong, { method: 'POST', body: JSON.stringify(body) }),
  patch: (duong, body) => goi(duong, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (duong) => goi(duong, { method: 'DELETE' }),
};
