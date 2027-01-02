'use client';
// Cac hook doc danh muc tu API. Trang nao can goi/vung thi goi hook o day,
// khong tu viet lai useEffect + fetch o tung trang.
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

// maNhom: MA nhom san pham ('global', 'storage', ...) | undefined (moi nhom dang ban).
// Tra ve { goi, loi, dangTai }.
export function dungGoi(maNhom) {
  const [goi, setGoi] = useState([]);
  const [loi, setLoi] = useState('');
  const [dangTai, setDangTai] = useState(true);

  useEffect(() => {
    let conDung = true;
    api
      .get(maNhom ? `/api/catalog/plans?group=${encodeURIComponent(maNhom)}` : '/api/catalog/plans')
      .then((d) => conDung && setGoi(d.plans ?? []))
      .catch((err) => conDung && setLoi(err.message))
      .finally(() => conDung && setDangTai(false));
    return () => {
      conDung = false;
    };
  }, [maNhom]);

  return { goi, loi, dangTai };
}

// Danh sach nhom dang ban, da sap theo sort_order. Hong thi tra mang rong: menu va trang
// chu van dung duoc.
export function dungNhom() {
  const [nhom, setNhom] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  useEffect(() => {
    let conDung = true;
    api
      .get('/api/catalog/groups')
      .then((d) => conDung && setNhom(d.groups ?? []))
      .catch(() => conDung && setNhom([]))
      .finally(() => conDung && setDangTai(false));
    return () => {
      conDung = false;
    };
  }, []);
  return { nhom, dangTai };
}

// Danh sach vung dang ban. Hong thi tra mang rong: noi dung cho hien co, khong bao loi.
export function dungVung() {
  const [vung, setVung] = useState([]);
  useEffect(() => {
    let conDung = true;
    api
      .get('/api/catalog/regions')
      .then((d) => conDung && setVung(d.regions ?? []))
      .catch(() => conDung && setVung([]));
    return () => {
      conDung = false;
    };
  }, []);
  return vung;
}
