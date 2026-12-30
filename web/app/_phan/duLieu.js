'use client';
// Cac hook doc danh muc tu API. Trang nao can goi/vung thi goi hook o day,
// khong tu viet lai useEffect + fetch o tung trang.
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';

// dong: 'global' | 'storage' | undefined (tat ca). Tra ve { goi, loi, dangTai }.
export function dungGoi(dong) {
  const [goi, setGoi] = useState([]);
  const [loi, setLoi] = useState('');
  const [dangTai, setDangTai] = useState(true);

  useEffect(() => {
    let conDung = true;
    api
      .get(dong ? `/api/catalog/plans?line=${dong}` : '/api/catalog/plans')
      .then((d) => conDung && setGoi(d.plans ?? []))
      .catch((err) => conDung && setLoi(err.message))
      .finally(() => conDung && setDangTai(false));
    return () => {
      conDung = false;
    };
  }, [dong]);

  return { goi, loi, dangTai };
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
