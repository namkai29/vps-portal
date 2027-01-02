'use client';
// Man quan tri danh muc, ba the ngang: Goi dich vu (bang long nhom -> goi) · Vung · He dieu
// hanh. The dang mo nam tren duong dan (?tab=) nen vao thang duoc va bam Back cung dung.
// Quyen vao man nay do admin/_phan/Canh.js lo, con chan THAT nam o may chu: authMw +
// roleMw('admin') tren ca nhanh /api/admin.
import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '../../../lib/api';
import DauTrang from '../_phan/DauTrang';
import TheGoi from './_phan/TheGoi';
import TheOs from './_phan/TheOs';
import TheVung from './_phan/TheVung';
import { DaiBao } from './_phan/kieu';

const THE = [
  { ma: 'goi', ten: 'Gói dịch vụ' },
  { ma: 'vung', ten: 'Vùng máy chủ' },
  { ma: 'he-dieu-hanh', ten: 'Hệ điều hành' },
];

function ThanDanhMuc() {
  const router = useRouter();
  const tho = useSearchParams().get('tab');
  const the = THE.some((t) => t.ma === tho) ? tho : 'goi';

  const [dl, setDl] = useState(null);
  const [bao, setBao] = useState(null); // { kieu: 'ok' | 'loi', chu }
  const [dangBan, setDangBan] = useState(null); // khoa nut dang goi may chu

  async function taiLai() {
    setDl(await api.get('/api/admin/catalog'));
  }

  useEffect(() => {
    taiLai().catch((e) => setBao({ kieu: 'loi', chu: e.message }));
  }, []);

  /**
   * Mot khuon cho moi nut goi may chu: khoa nut, goi, TAI LAI tu may chu (so tren man hinh
   * phai la so may chu tra ve, khong phai so trinh duyet tu doan), roi bao ket qua. May chu
   * tu choi (400/409) thi hien NGUYEN cau no tra ve.
   */
  async function lam(khoa, viec, chuOk) {
    setBao(null);
    setDangBan(khoa);
    try {
      await viec();
      await taiLai();
      setBao({ kieu: 'ok', chu: chuOk });
    } catch (e) {
      setBao({ kieu: 'loi', chu: e.message });
    } finally {
      setDangBan(null);
    }
  }

  function batTat(loai, id, dangBat, nhan) {
    lam(`${loai}-${id}`, () => api.patch(`/api/admin/${loai}/${id}/active`, { is_active: dangBat ? 0 : 1 }),
      `${dangBat ? 'Đã tắt' : 'Đã bật'} ${nhan}`);
  }

  function chonThe(ma) {
    setBao(null);
    router.replace(`/admin/danh-muc?tab=${ma}`, { scroll: false });
  }

  return (
    <>
      <DauTrang
        tieuDe="Danh mục"
        moTa="Sửa ở đây là khách thấy ngay trên trang bán hàng — không ai phải sờ vào seed-dev.js."
      />

      <div role="tablist" aria-label="Phần danh mục" className="mb-6 flex flex-wrap gap-1 border-b border-vien">
        {THE.map((t) => (
          <button
            key={t.ma}
            type="button"
            role="tab"
            data-the={t.ma}
            aria-selected={t.ma === the}
            onClick={() => chonThe(t.ma)}
            className={`-mb-px cursor-pointer border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors ${
              t.ma === the ? 'border-nhan text-nhan' : 'border-transparent text-chu-phu hover:text-chu'
            }`}
          >
            {t.ten}
          </button>
        ))}
      </div>

      <DaiBao bao={bao} />

      {!dl ? (
        <p className="text-sm text-chu-phu">Đang tải danh mục…</p>
      ) : the === 'goi' ? (
        <TheGoi dl={dl} lam={lam} dangBan={dangBan} />
      ) : the === 'vung' ? (
        <TheVung dl={dl} batTat={batTat} dangBan={dangBan} />
      ) : (
        <TheOs dl={dl} batTat={batTat} dangBan={dangBan} />
      )}
    </>
  );
}

// Next.js 15 doi useSearchParams nam trong <Suspense>, thieu la `npm run build` hong.
export default function QuanTriDanhMuc() {
  return (
    <Suspense fallback={<DauTrang tieuDe="Danh mục" moTa="Đang tải danh mục…" />}>
      <ThanDanhMuc />
    </Suspense>
  );
}
