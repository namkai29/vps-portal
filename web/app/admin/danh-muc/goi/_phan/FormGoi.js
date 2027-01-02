'use client';
// Form cau hinh mot goi, dung chung cho trang them moi va trang sua. Trinh duyet chi doi chu
// sang so; moi luat (khoang vCPU/RAM/dia, gia nam >= gia thang, ma trung) kiem o may chu va
// cau tu choi hien NGUYEN VAN o dai do dau form.
import { useState } from 'react';
import { tien } from '../../../../_phan/tien';
import { nutChinh, nutPhu, oNhap } from '../../_phan/kieu';

const VE_DANH_MUC = '/admin/danh-muc?tab=goi';

// Moi o nhap giu dang CHUOI de so sanh "da sua chua" cho chac; gia tu CSDL ve dang
// "89000.00" nen cat duoi .00 truoc.
function banDau(goi, nhom) {
  return {
    code: goi?.code ?? '',
    name: goi?.name ?? '',
    group_id: String(goi?.group_id ?? nhom[0]?.id ?? ''),
    is_active: goi ? Number(goi.is_active) === 1 : true,
    is_featured: goi ? Number(goi.is_featured) === 1 : false,
    vcpu: goi ? String(goi.vcpu) : '',
    ram_mb: goi ? String(goi.ram_mb) : '',
    disk_gb: goi ? String(goi.disk_gb) : '',
    bandwidth: goi?.bandwidth ?? '',
    price_month: goi ? String(Number(goi.price_month)) : '',
    price_year: goi ? String(Number(goi.price_year)) : '',
  };
}

// O trong thi gui null de may chu bao "phai la so nguyen" — khong tu doan so 0.
const so = (v) => (String(v).trim() === '' ? null : Number(v));

function O({ nhan, goiY, children }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide text-chu-nhat">{nhan}</span>
      {children}
      {goiY && <span className="mt-1 block text-xs text-chu-mo">{goiY}</span>}
    </label>
  );
}

function KhoiForm({ tieuDe, children }) {
  return (
    <section className="mb-6 overflow-hidden rounded-2xl border border-vien bg-white">
      <h2 className="border-b border-vien px-5 py-3.5 font-display text-base font-bold text-chu">{tieuDe}</h2>
      <div className="grid gap-5 px-5 py-5 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </section>
  );
}

export default function FormGoi({ goi, nhom, onLuu }) {
  const goc = banDau(goi, nhom);
  const [f, setF] = useState(goc);
  const [loi, setLoi] = useState('');
  const [dangLuu, setDangLuu] = useState(false);

  const doi = (k) => (e) => setF((t) => ({ ...t, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }));
  // Chi bat nut Luu khi co thay doi that, de khoi goi may chu vo ich.
  const daSua = Object.keys(goc).some((k) => f[k] !== goc[k]);

  async function luu(e) {
    e.preventDefault();
    setLoi('');
    setDangLuu(true);
    try {
      await onLuu({
        code: f.code.trim(),
        name: f.name,
        group_id: so(f.group_id),
        is_active: f.is_active ? 1 : 0,
        is_featured: f.is_featured ? 1 : 0,
        vcpu: so(f.vcpu),
        ram_mb: so(f.ram_mb),
        disk_gb: so(f.disk_gb),
        bandwidth: f.bandwidth,
        price_month: so(f.price_month),
        price_year: so(f.price_year),
      });
    } catch (err) {
      setLoi(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setDangLuu(false);
    }
  }

  return (
    <form onSubmit={luu} noValidate>
      {loi && (
        <div role="alert" data-loi-form className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-800">
          {loi}
        </div>
      )}

      <KhoiForm tieuDe="Nhận dạng">
        <O nhan="Mã gói" goiY="Chữ thường, số và gạch ngang, 2-30 ký tự.">
          <input name="code" className={`${oNhap} font-mono`} value={f.code} onChange={doi('code')} />
        </O>
        <O nhan="Tên gói">
          <input name="name" className={oNhap} value={f.name} onChange={doi('name')} />
        </O>
        <O nhan="Nhóm sản phẩm">
          <select name="group_id" className={oNhap} value={f.group_id} onChange={doi('group_id')}>
            {nhom.map((n) => (
              <option key={n.id} value={String(n.id)}>{n.name}{Number(n.is_active) === 1 ? '' : ' (tạm dừng)'}</option>
            ))}
          </select>
        </O>
        <label className="flex items-center gap-2 text-sm text-chu">
          <input name="is_active" type="checkbox" checked={f.is_active} onChange={doi('is_active')} />
          Đang bán
        </label>
        <label className="flex items-center gap-2 text-sm text-chu">
          <input name="is_featured" type="checkbox" checked={f.is_featured} onChange={doi('is_featured')} />
          Gói tiêu biểu (hiện ở khối "Tiêu biểu" trang chủ)
        </label>
      </KhoiForm>

      <KhoiForm tieuDe="Cấu hình máy">
        <O nhan="vCPU" goiY="1 – 64">
          <input name="vcpu" type="number" inputMode="numeric" className={`${oNhap} font-mono`} value={f.vcpu} onChange={doi('vcpu')} />
        </O>
        <O nhan="RAM (MB)" goiY={`512 – 262144${so(f.ram_mb) ? ` · = ${so(f.ram_mb) / 1024} GB` : ''}`}>
          <input name="ram_mb" type="number" inputMode="numeric" className={`${oNhap} font-mono`} value={f.ram_mb} onChange={doi('ram_mb')} />
        </O>
        <O nhan="Ổ đĩa (GB)" goiY="10 – 8192">
          <input name="disk_gb" type="number" inputMode="numeric" className={`${oNhap} font-mono`} value={f.disk_gb} onChange={doi('disk_gb')} />
        </O>
        <div className="sm:col-span-2 lg:col-span-3">
          <O nhan="Chữ băng thông" goiY="Chữ quảng cáo hiện nguyên văn trên thẻ gói, 2-80 ký tự.">
            <input name="bandwidth" className={oNhap} value={f.bandwidth} onChange={doi('bandwidth')} />
          </O>
        </div>
      </KhoiForm>

      <KhoiForm tieuDe="Giá">
        <O nhan="Giá theo tháng (đồng)" goiY={so(f.price_month) ? tien(so(f.price_month)) : undefined}>
          <input name="price_month" type="number" inputMode="numeric" className={`${oNhap} text-right font-mono`} value={f.price_month} onChange={doi('price_month')} />
        </O>
        <O nhan="Giá theo năm (đồng)" goiY={so(f.price_year) ? tien(so(f.price_year)) : undefined}>
          <input name="price_year" type="number" inputMode="numeric" className={`${oNhap} text-right font-mono`} value={f.price_year} onChange={doi('price_year')} />
        </O>
      </KhoiForm>

      <div className="flex justify-end gap-2">
        <a href={VE_DANH_MUC} className={`${nutPhu} inline-block`}>Huỷ</a>
        <button type="submit" className={nutChinh} disabled={!daSua || dangLuu}>{dangLuu ? 'Đang lưu…' : 'Lưu'}</button>
      </div>
    </form>
  );
}

export { VE_DANH_MUC };
