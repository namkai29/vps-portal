'use client';
// The "Goi dich vu": bang long theo mau trang Products/Services cua WHMCS — dong xam la
// nhom, duoi no la cac goi thuoc nhom. Cau hinh mot goi sua o trang rieng /goi/[id];
// nhom chi 8 truong nen sua bang hop thoai ngay tai day.
import { useState } from 'react';
import { api } from '../../../../lib/api';
import { tien } from '../../../_phan/tien';
import HopThoaiNhom from './HopThoaiNhom';
import { Chip, Khoi, nutChinh, nutPhu, nutXoa, oTd, oTh } from './kieu';

const SO_COT = 7;

function cauHinh(g) {
  return `${g.vcpu} vCPU · ${g.ram_mb / 1024} GB · ${g.disk_gb} GB`;
}

export default function TheGoi({ dl, lam, dangBan }) {
  // hop: null = dong; { nhom: null } = them moi; { nhom } = sua nhom do
  const [hop, setHop] = useState(null);
  const khoa = dangBan !== null;

  function xoaNhom(n) {
    if (!window.confirm(`Xoá nhóm "${n.name}"?`)) return;
    lam(`grp-${n.id}`, () => api.delete(`/api/admin/groups/${n.id}`), `Đã xoá nhóm ${n.code}`);
  }

  function xoaGoi(g) {
    if (!window.confirm(`Xoá gói "${g.name}"?`)) return;
    lam(`plan-${g.id}`, () => api.delete(`/api/admin/plans/${g.id}`), `Đã xoá gói ${g.code}`);
  }

  function thuTu(n, huong) {
    lam(`grp-${n.id}`, () => api.patch(`/api/admin/groups/${n.id}/thu-tu`, { huong }), `Đã đổi thứ tự nhóm ${n.code}`);
  }

  function batTat(loai, id, dangBat, nhan) {
    lam(`${loai}-${id}`, () => api.patch(`/api/admin/${loai}/${id}/active`, { is_active: dangBat ? 0 : 1 }),
      `${dangBat ? 'Đã tắt' : 'Đã bật'} ${nhan}`);
  }

  return (
    <>
      <Khoi
        tieuDe="Gói VPS theo nhóm"
        chuThich="Tắt một nhóm là mọi gói của nhóm đó biến khỏi trang chủ và bảng giá, dù từng gói vẫn đang bán."
        phai={
          <>
            <button type="button" className={nutPhu} disabled={khoa} onClick={() => setHop({ nhom: null })}>
              + Thêm nhóm
            </button>
            <a href="/admin/danh-muc/goi/moi" className={`${nutChinh} inline-block`}>+ Thêm gói</a>
          </>
        }
      >
        <table className="w-full min-w-[1040px] text-sm">
          <thead>
            <tr>
              <th className={oTh}>Tên gói</th>
              <th className={oTh}>Cấu hình</th>
              <th className={oTh}>Băng thông</th>
              <th className={`${oTh} text-right`}>Giá tháng</th>
              <th className={`${oTh} text-right`}>Giá năm</th>
              <th className={oTh}>Trạng thái</th>
              <th className={oTh} />
            </tr>
          </thead>
          {dl.groups.map((n, i) => {
            const goi = dl.plans.filter((g) => Number(g.group_id) === Number(n.id));
            return (
              <tbody key={n.id} data-nhom={n.code}>
                <tr className="bg-nen-xanh/70">
                  <td colSpan={SO_COT} className="border-b border-vien px-3 py-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="font-display text-[15px] font-bold text-chu">{n.name}</span>
                        <span className="font-mono text-[13px] text-chu-nhat">{n.code}</span>
                        <span className="text-chu-nhat">· {goi.length} gói</span>
                        <Chip bat={n.is_active} />
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        <button type="button" className={nutPhu} aria-label={`Đưa nhóm ${n.code} lên`}
                          disabled={khoa || i === 0} onClick={() => thuTu(n, 'len')}>▲</button>
                        <button type="button" className={nutPhu} aria-label={`Đưa nhóm ${n.code} xuống`}
                          disabled={khoa || i === dl.groups.length - 1} onClick={() => thuTu(n, 'xuong')}>▼</button>
                        <button type="button" className={nutPhu} disabled={khoa} onClick={() => setHop({ nhom: n })}>Sửa</button>
                        <button type="button" className={nutPhu} disabled={khoa}
                          onClick={() => batTat('groups', n.id, n.is_active, `nhóm ${n.code}`)}>
                          {n.is_active ? 'Tắt' : 'Bật'}
                        </button>
                        <button type="button" className={nutXoa} disabled={khoa} onClick={() => xoaNhom(n)}>Xoá</button>
                      </div>
                    </div>
                  </td>
                </tr>
                {goi.length === 0 ? (
                  <tr>
                    <td colSpan={SO_COT} className={`${oTd} pl-8 italic text-chu-mo`}>Nhóm này chưa có gói nào</td>
                  </tr>
                ) : (
                  goi.map((g) => (
                    <tr key={g.id} data-goi={g.code} className={g.is_active ? '' : 'bg-nen-nhat/60'}>
                      <td className={`${oTd} min-w-[190px] pl-8`}>
                        <a href={`/admin/danh-muc/goi/${g.id}`} className="block whitespace-nowrap font-semibold text-nhan hover:text-nhan-dam">
                          {g.name}
                        </a>
                        <span className="mt-0.5 flex items-center gap-2 whitespace-nowrap">
                          <span className="font-mono text-[12px] text-chu-mo">{g.code}</span>
                          {g.is_featured === 1 && (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">Tiêu biểu</span>
                          )}
                        </span>
                      </td>
                      <td className={`${oTd} whitespace-nowrap text-chu-phu`} data-cau-hinh>{cauHinh(g)}</td>
                      <td className={`${oTd} max-w-[260px] truncate text-chu-phu`} title={g.bandwidth}>{g.bandwidth}</td>
                      <td className={`${oTd} whitespace-nowrap text-right font-mono`}>{tien(g.price_month)}</td>
                      <td className={`${oTd} whitespace-nowrap text-right font-mono`}>{tien(g.price_year)}</td>
                      <td className={oTd}><Chip bat={g.is_active} /></td>
                      <td className={`${oTd} whitespace-nowrap text-right`}>
                        <a href={`/admin/danh-muc/goi/${g.id}`} className={`${nutPhu} inline-block`}>Sửa</a>{' '}
                        <button type="button" className={nutPhu} disabled={khoa}
                          onClick={() => batTat('plans', g.id, g.is_active, `gói ${g.code}`)}>
                          {g.is_active ? 'Tắt' : 'Bật'}
                        </button>{' '}
                        <button type="button" className={nutXoa} disabled={khoa} onClick={() => xoaGoi(g)}>Xoá</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            );
          })}
        </table>
      </Khoi>

      {hop && <HopThoaiNhom nhom={hop.nhom} lam={lam} onDong={() => setHop(null)} />}
    </>
  );
}
