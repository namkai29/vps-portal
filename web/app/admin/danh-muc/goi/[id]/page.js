'use client';
// Trang sua cau hinh mot goi. Bat/tat ban di duong rieng /active vi may chu giu luat
// "phai con it nhat mot goi dang ban" o do; cac truong con lai di PATCH /plans/:id.
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '../../../../../lib/api';
import DauTrang from '../../../_phan/DauTrang';
import FormGoi, { VE_DANH_MUC } from '../_phan/FormGoi';

export default function SuaGoi() {
  const { id } = useParams();
  const router = useRouter();
  const [dl, setDl] = useState(null);
  const [loi, setLoi] = useState('');

  useEffect(() => {
    api.get('/api/admin/catalog').then(setDl).catch((e) => setLoi(e.message));
  }, []);

  const goi = dl?.plans.find((g) => String(g.id) === String(id)) ?? null;

  async function luu(truong) {
    const { is_active: batMoi, ...con } = truong;
    await api.patch(`/api/admin/plans/${goi.id}`, con);
    if (batMoi !== Number(goi.is_active)) {
      await api.patch(`/api/admin/plans/${goi.id}/active`, { is_active: batMoi });
    }
    router.push(VE_DANH_MUC);
  }

  return (
    <>
      <a href={VE_DANH_MUC} className="mb-3 inline-block text-sm font-medium text-nhan hover:text-nhan-dam">← Danh mục gói</a>
      {loi && <p className="text-sm font-medium text-red-700">{loi}</p>}
      {!dl ? (
        !loi && <DauTrang tieuDe="Cấu hình gói" moTa="Đang tải…" />
      ) : !goi ? (
        <>
          <DauTrang tieuDe="Không tìm thấy gói" moTa={`Không có gói nào mang số ${id} — có thể đã bị xoá.`} />
          <a href={VE_DANH_MUC} className="text-sm font-semibold text-nhan hover:text-nhan-dam">Quay về danh mục</a>
        </>
      ) : (
        <>
          <DauTrang tieuDe={`Cấu hình gói ${goi.name}`} moTa="Đổi cấu hình ở đây chỉ áp cho máy bán từ nay về sau; máy đã cấp giữ nguyên thông số." />
          <FormGoi key={goi.id} goi={goi} nhom={dl.groups} onLuu={luu} />
        </>
      )}
    </>
  );
}
