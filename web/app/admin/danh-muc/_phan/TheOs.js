'use client';
// The "He dieu hanh": bang tach nguyen tu man danh muc cu, khong doi hanh vi.
import { Chip, Khoi, nutPhu, oTd, oTh } from './kieu';

export default function TheOs({ dl, batTat, dangBan }) {
  return (
    <Khoi tieuDe="Hệ điều hành">
      <table className="w-full min-w-[720px] text-sm">
        <thead>
          <tr>
            <th className={oTh}>Tên</th>
            <th className={oTh}>Dòng</th>
            <th className={oTh}>Vùng</th>
            <th className={oTh}>VMID mẫu</th>
            <th className={oTh}>Trạng thái</th>
            <th className={oTh} />
          </tr>
        </thead>
        <tbody>
          {dl.os.map((h) => (
            <tr key={h.id} className={h.is_active ? '' : 'bg-nen-nhat/60'}>
              <td className={oTd}>{h.name}</td>
              <td className={`${oTd} text-chu-phu`}>{h.family}</td>
              <td className={`${oTd} font-mono text-[13px] text-chu-phu`}>
                {dl.regions.find((v) => v.id === h.region_id)?.code ?? h.region_id}
              </td>
              <td className={`${oTd} font-mono text-[13px]`}>{h.pve_template_vmid}</td>
              <td className={oTd}><Chip bat={h.is_active} /></td>
              <td className={oTd}>
                <button
                  type="button"
                  className={nutPhu}
                  disabled={dangBan !== null}
                  onClick={() => batTat('os', h.id, h.is_active, h.name)}
                >
                  {h.is_active ? 'Tắt' : 'Bật'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Khoi>
  );
}
