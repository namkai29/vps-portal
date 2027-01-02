'use client';
// The "Vung may chu": bang vung tach nguyen tu man danh muc cu, khong doi hanh vi.
import { Chip, Khoi, nutPhu, oTd, oTh } from './kieu';

export default function TheVung({ dl, batTat, dangBan }) {
  return (
    <Khoi
      tieuDe="Vùng"
      chuThich="Tắt một vùng là mọi hệ điều hành của vùng đó cũng biến khỏi danh mục công khai."
    >
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr>
            <th className={oTh}>Mã</th>
            <th className={oTh}>Tên</th>
            <th className={oTh}>Node</th>
            <th className={oTh}>Dải VMID</th>
            <th className={oTh}>Trạng thái</th>
            <th className={oTh} />
          </tr>
        </thead>
        <tbody>
          {dl.regions.map((v) => (
            <tr key={v.id} data-vung={v.code} className={v.is_active ? '' : 'bg-nen-nhat/60'}>
              <td className={`${oTd} font-mono text-[13px] text-chu-phu`}>{v.code}</td>
              <td className={oTd}>{v.name}</td>
              <td className={`${oTd} font-mono text-[13px]`}>{v.pve_node}</td>
              <td className={`${oTd} whitespace-nowrap font-mono text-[13px]`}>{v.vmid_min}–{v.vmid_max}</td>
              <td className={oTd}><Chip bat={v.is_active} /></td>
              <td className={oTd}>
                <button
                  type="button"
                  className={nutPhu}
                  disabled={dangBan !== null}
                  onClick={() => batTat('regions', v.id, v.is_active, `vùng ${v.code}`)}
                >
                  {v.is_active ? 'Tắt' : 'Bật'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Khoi>
  );
}
