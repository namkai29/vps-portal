'use client';
// Trang them goi moi. Nhom lay tu /api/admin/catalog (ca nhom dang tam dung) de goi moi co
// the dat san vao nhom chua mo ban.
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '../../../../../lib/api';
import DauTrang from '../../../_phan/DauTrang';
import FormGoi, { VE_DANH_MUC } from '../_phan/FormGoi';

export default function ThemGoi() {
  const router = useRouter();
  const [nhom, setNhom] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api.get('/api/admin/catalog').then((d) => setNhom(d.groups)).catch((e) => setLoi(e.message));
  }, []);

  async function luu(truong) {
    await api.post('/api/admin/plans', truong);
    router.push(VE_DANH_MUC);
  }

  return (
    <>
      <a href={VE_DANH_MUC} className="mb-3 inline-block text-sm font-medium text-nhan hover:text-nhan-dam">← Danh mục gói</a>
      <DauTrang tieuDe="Thêm gói mới" moTa="Gói lưu xong là khách thấy ngay trên trang của nhóm, nếu gói và nhóm đều đang bán." />
      {loi && <p className="text-sm font-medium text-red-700">{loi}</p>}
      {nhom && (nhom.length === 0
        ? <p className="text-sm text-chu-phu">Chưa có nhóm sản phẩm nào — hãy thêm nhóm trước.</p>
        : <FormGoi goi={null} nhom={nhom} onLuu={luu} />)}
    </>
  );
}
