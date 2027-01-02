'use client';
// Hop thoai them / sua nhom san pham. Mot hop dung cho ca hai: co prop `nhom` la sua (PATCH),
// khong co la them moi (POST). Ma nhom nam tren URL /vps/<ma> nen khoa lai khi sua — doi ma
// la lam chet moi lien ket da phat ra ngoai.
import { useEffect, useState } from 'react';
import { api } from '../../../../lib/api';
import { nutChinh, nutPhu, oNhap } from './kieu';

function banDau(nhom) {
  return {
    code: nhom?.code ?? '',
    name: nhom?.name ?? '',
    mo_ta: nhom?.mo_ta ?? '',
    bo_xu_ly: nhom?.bo_xu_ly ?? '',
    luu_tru: nhom?.luu_tru ?? '',
    do_tin_cay: nhom?.do_tin_cay ?? '',
    sort_order: nhom ? String(nhom.sort_order) : '',
    is_active: nhom ? Number(nhom.is_active) === 1 : true,
  };
}

function O({ nhan, goiY, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-chu-nhat">{nhan}</span>
      {children}
      {goiY && <span className="mt-1 block text-xs text-chu-mo">{goiY}</span>}
    </label>
  );
}

export default function HopThoaiNhom({ nhom, lam, onDong }) {
  const sua = !!nhom;
  const [f, setF] = useState(() => banDau(nhom));
  const [loi, setLoi] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  useEffect(() => {
    function phim(e) { if (e.key === 'Escape') onDong(); }
    window.addEventListener('keydown', phim);
    return () => window.removeEventListener('keydown', phim);
  }, [onDong]);

  const doi = (k) => (e) => setF((t) => ({ ...t, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));

  async function luu(e) {
    e.preventDefault();
    setLoi('');
    const than = {
      name: f.name, mo_ta: f.mo_ta, bo_xu_ly: f.bo_xu_ly, luu_tru: f.luu_tru, do_tin_cay: f.do_tin_cay,
    };
    if (f.sort_order.trim() !== '') than.sort_order = Number(f.sort_order);
    setDangLuu(true);
    try {
      if (sua) {
        await api.patch(`/api/admin/groups/${nhom.id}`, than);
        // Bat/tat di duong rieng: may chu giu luat "phai con mot nhom dang ban" o do.
        const batMoi = f.is_active ? 1 : 0;
        if (batMoi !== Number(nhom.is_active)) {
          await api.patch(`/api/admin/groups/${nhom.id}/active`, { is_active: batMoi });
        }
      } else {
        await api.post('/api/admin/groups', { ...than, code: f.code, is_active: f.is_active ? 1 : 0 });
      }
      onDong();
      // lam(): tai lai danh muc tu may chu roi bao xanh o dau man
      lam('grp-luu', async () => {}, sua ? `Đã lưu nhóm ${nhom.code}` : `Đã thêm nhóm ${f.code}`);
    } catch (err) {
      setLoi(err.message);
    } finally {
      setDangLuu(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 px-4 py-10"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onDong(); }}
    >
      <form
        role="dialog"
        aria-modal="true"
        aria-label={sua ? 'Sửa nhóm sản phẩm' : 'Thêm nhóm sản phẩm'}
        onSubmit={luu}
        className="w-full max-w-xl rounded-2xl border border-vien bg-white shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-vien px-5 py-4">
          <h2 className="font-display text-lg font-bold text-chu">{sua ? `Sửa nhóm ${nhom.name}` : 'Thêm nhóm sản phẩm'}</h2>
          <button type="button" aria-label="Đóng" onClick={onDong} className="cursor-pointer rounded-lg px-2 py-1 text-xl leading-none text-chu-nhat hover:text-chu">×</button>
        </div>

        <div className="space-y-4 px-5 py-5">
          {loi && <p data-loi-hop className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm font-medium text-red-800">{loi}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            <O nhan="Mã nhóm" goiY={sua ? 'Mã nằm trên đường dẫn /vps/<mã>, không đổi được.' : 'Chữ thường, số, gạch ngang — thành đường dẫn /vps/<mã>.'}>
              <input name="code" className={`${oNhap} font-mono ${sua ? 'bg-nen-nhat text-chu-nhat' : ''}`} value={f.code} onChange={doi('code')} readOnly={sua} required />
            </O>
            <O nhan="Tên hiển thị">
              <input name="name" className={oNhap} value={f.name} onChange={doi('name')} required />
            </O>
          </div>
          <O nhan="Mô tả đầu trang sản phẩm">
            <textarea name="mo_ta" rows={3} className={oNhap} value={f.mo_ta} onChange={doi('mo_ta')} maxLength={500} />
          </O>
          <div className="grid gap-4 sm:grid-cols-3">
            <O nhan="Bộ xử lý"><input name="bo_xu_ly" className={oNhap} value={f.bo_xu_ly} onChange={doi('bo_xu_ly')} maxLength={120} /></O>
            <O nhan="Lưu trữ"><input name="luu_tru" className={oNhap} value={f.luu_tru} onChange={doi('luu_tru')} maxLength={120} /></O>
            <O nhan="Độ tin cậy"><input name="do_tin_cay" className={oNhap} value={f.do_tin_cay} onChange={doi('do_tin_cay')} maxLength={120} /></O>
          </div>
          <div className="grid items-end gap-4 sm:grid-cols-2">
            <O nhan="Thứ tự" goiY={sua ? undefined : 'Bỏ trống thì xếp cuối danh sách.'}>
              <input name="sort_order" type="number" min={0} className={oNhap} value={f.sort_order} onChange={doi('sort_order')} />
            </O>
            <label className="flex items-center gap-2 pb-2 text-sm text-chu">
              <input name="is_active" type="checkbox" checked={f.is_active} onChange={doi('is_active')} />
              Đang bán
            </label>
          </div>
        </div>

        <div className="flex justify-end gap-2 border-t border-vien px-5 py-4">
          <button type="button" className={nutPhu} onClick={onDong}>Huỷ</button>
          <button type="submit" className={nutChinh} disabled={dangLuu}>{dangLuu ? 'Đang lưu…' : 'Lưu'}</button>
        </div>
      </form>
    </div>
  );
}
