'use client';

// Mot cho duy nhat goi API. Moi trang deu di qua day, khong tu goi fetch.
const KHOA = 'vps_portal_phien';

export function luuPhien(phien) {
  localStorage.setItem(KHOA, JSON.stringify(phien));
}

export function layToken() {
  try {
    return JSON.parse(localStorage.getItem(KHOA) ?? '{}').accessToken ?? null;
  } catch {
    return null;
  }
}

export function xoaPhien() {
  localStorage.removeItem(KHOA);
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
};
