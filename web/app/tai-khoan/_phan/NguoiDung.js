'use client';
// Mot lan hoi /api/auth/me cho ca khu khach. Lop canh da hoi roi, nen moi trang con chi viec
// lay lai qua context — khong trang nao duoc goi dungNguoiDung() lan nua (goi lai la them mot
// luot API va ten khach chop tat mot nhip truoc khi hien).
import { createContext, useContext } from 'react';

const Cho = createContext(null);

export function ChoNguoiDung({ nguoi, children }) {
  return <Cho.Provider value={nguoi}>{children}</Cho.Provider>;
}

export function dungNguoiKhach() {
  return useContext(Cho);
}
