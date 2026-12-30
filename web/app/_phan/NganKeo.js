'use client';
// Ngan keo cau hinh mot goi: 4 buoc vung -> he dieu hanh -> chu ky -> hostname.
// Vung va he dieu hanh doc tu API (he dieu hanh goi lai moi khi doi vung).
// Chu ky CHI co thang va nam vi CSDL chi co price_month / price_year.
// Giai doan 2 chua co API dat hang: chua dang nhap thi dan sang /dang-nhap, da dang nhap thi
// mo hop xac nhan nhung noi ro dat hang mo o giai doan 3.
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import BieuTuong from './BieuTuong';
import { dungVung } from './duLieu';
import { dungNguoiDung } from './phien';
import { tien } from './tien';
import { CHI_TIEU, tietKiemNam } from './thongSo';

// Hostname: chu thuong, so, gach ngang, cham; moi nhan 1-63 ky tu, khong bat dau/ket thuc bang '-'.
const RE_HOSTNAME = /^(?=.{1,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)(\.[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?)*$/;

const LOP_CHON = 'bg-nen-chon border-nhan text-nhan';
const LOP_THUONG = 'bg-white border-vien text-chu-phu hover:border-vien-dam';

function HopXacNhan({ goi, vung, os, chuKy, hostname, tong, onDong }) {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-chu/40 p-5" role="dialog" aria-modal="true" aria-labelledby="xac-nhan-tieu-de">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-vien bg-white shadow-2xl">
        <div className="border-b border-vien bg-nen-nhat px-6 py-5">
          <p className="text-xs font-medium text-nhan">Xác nhận đơn hàng</p>
          <h3 id="xac-nhan-tieu-de" className="font-display text-lg font-bold text-chu">{goi.name}</h3>
        </div>
        <dl className="space-y-2.5 px-6 py-5 text-sm">
          {[
            ['Trung tâm dữ liệu', vung?.name ?? '—'],
            ['Hệ điều hành', os?.name ?? '—'],
            ['Chu kỳ', chuKy === 'nam' ? '12 tháng' : '1 tháng'],
            ['Hostname', hostname],
          ].map(([ten, giaTri]) => (
            <div key={ten} className="flex justify-between gap-4">
              <dt className="text-chu-nhat">{ten}</dt>
              <dd className={`text-right font-medium text-chu ${ten === 'Hostname' ? 'font-mono break-all' : ''}`}>{giaTri}</dd>
            </div>
          ))}
          <div className="flex items-baseline justify-between gap-4 border-t border-vien pt-3">
            <dt className="font-semibold text-chu">Tổng cộng</dt>
            <dd className="font-mono text-xl font-bold tabular-nums text-chu">{tien(tong)}</dd>
          </div>
        </dl>
        <div className="mx-6 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm leading-relaxed text-[#92400E]">
          Đặt hàng mở ở giai đoạn 3 (đơn hàng, hoá đơn, ví tiền). Cấu hình của bạn chưa được gửi đi.
        </div>
        <div className="flex gap-3 px-6 py-5">
          <button
            type="button"
            onClick={onDong}
            className="flex-1 cursor-pointer rounded-lg border border-vien-o bg-white py-2.5 text-sm font-semibold text-chu transition-colors hover:border-vien-dam"
          >
            Quay lại
          </button>
          <button
            type="button"
            disabled
            title="Đang dựng"
            className="flex-1 cursor-not-allowed rounded-lg bg-nhan py-2.5 text-sm font-semibold text-white opacity-50"
          >
            Đặt hàng
          </button>
        </div>
      </div>
    </div>
  );
}

export default function NganKeo({ goi, onDong }) {
  const vung = dungVung();
  const nguoi = dungNguoiDung();
  const [vungId, setVungId] = useState(null);
  const [dsOs, setDsOs] = useState([]);
  const [osId, setOsId] = useState('');
  const [loiOs, setLoiOs] = useState('');
  const [chuKy, setChuKy] = useState('thang');
  const [hostname, setHostname] = useState(`${goi.code}-1.vpsportal.local`);
  const [moXacNhan, setMoXacNhan] = useState(false);

  // Co danh sach vung thi chon san vung dau tien
  useEffect(() => {
    if (vungId == null && vung.length > 0) setVungId(vung[0].id);
  }, [vung, vungId]);

  // Doi vung -> hoi lai he dieu hanh cua vung do
  useEffect(() => {
    if (vungId == null) return;
    let conDung = true;
    setLoiOs('');
    api
      .get(`/api/catalog/os?region_id=${vungId}`)
      .then((d) => {
        if (!conDung) return;
        const ds = d.os ?? [];
        setDsOs(ds);
        setOsId(ds[0] ? String(ds[0].id) : '');
      })
      .catch((err) => conDung && setLoiOs(err.message));
    return () => {
      conDung = false;
    };
  }, [vungId]);

  // Esc de dong, khoa cuon trang phia sau khi ngan keo mo
  useEffect(() => {
    function phim(e) {
      if (e.key === 'Escape') (moXacNhan ? setMoXacNhan(false) : onDong());
    }
    document.addEventListener('keydown', phim);
    const cu = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', phim);
      document.body.style.overflow = cu;
    };
  }, [onDong, moXacNhan]);

  const hostnameDung = RE_HOSTNAME.test(hostname);
  const tong = chuKy === 'nam' ? Number(goi.price_year) : Number(goi.price_month);
  const tietKiem = tietKiemNam(goi);
  // Tam tinh nam = 12 x gia thang; phan chenh voi price_year hien thanh mot dong rieng.
  const tamTinh = chuKy === 'nam' && tietKiem ? Number(goi.price_month) * 12 : tong;
  const vungChon = vung.find((v) => v.id === vungId);
  const osChon = dsOs.find((h) => String(h.id) === osId);
  const duDieuKien = hostnameDung && vungChon && osChon;

  function bamDatMua() {
    if (!nguoi) {
      window.location.href = '/dang-nhap';
      return;
    }
    if (duDieuKien) setMoXacNhan(true);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-chu/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ngan-keo-tieu-de"
      onMouseDown={(e) => e.target === e.currentTarget && onDong()}
    >
      <aside className="flex h-full w-full max-w-lg flex-col border-l border-vien bg-white shadow-2xl">
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-vien bg-nen-nhat px-6 py-5">
          <div>
            <p className="text-xs font-medium text-nhan">Cấu hình máy chủ ảo</p>
            <h2 id="ngan-keo-tieu-de" className="font-display text-lg font-bold text-chu">{goi.name}</h2>
          </div>
          <button
            type="button"
            onClick={onDong}
            aria-label="Đóng bảng cấu hình"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg text-chu-phu transition-colors hover:bg-[#E4F0FA] hover:text-chu"
          >
            <BieuTuong ten="x" className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          <div className="flex flex-wrap gap-x-3 gap-y-1 rounded-xl border border-vien bg-nen-nhat p-4 text-sm tabular-nums text-chu-vua">
            {CHI_TIEU.map((ct, i) => (
              <span key={ct.ma} className="inline-flex gap-3">
                {i > 0 && <span aria-hidden="true">·</span>}
                <span className={i === 0 ? 'font-semibold text-chu' : ''}>{ct.doc(goi)}</span>
              </span>
            ))}
          </div>

          <div>
            <p className="mb-2.5 text-sm font-semibold text-chu">1. Chọn trung tâm dữ liệu</p>
            {vung.length === 0 ? (
              <p className="text-sm text-chu-nhat">Đang tải danh sách trung tâm dữ liệu...</p>
            ) : (
              <div className="grid gap-2.5 [grid-template-columns:repeat(auto-fit,minmax(140px,1fr))]">
                {vung.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setVungId(v.id)}
                    aria-pressed={v.id === vungId}
                    className={`cursor-pointer rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${
                      v.id === vungId ? LOP_CHON : LOP_THUONG
                    }`}
                  >
                    {v.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <label htmlFor="ngan-keo-os" className="mb-2 block text-sm font-semibold text-chu">2. Hệ điều hành cài sẵn</label>
            <select
              id="ngan-keo-os"
              value={osId}
              onChange={(e) => setOsId(e.target.value)}
              disabled={dsOs.length === 0}
              className="w-full rounded-lg border border-vien-o bg-white px-3.5 py-2.5 text-sm text-chu focus:border-nhan focus:outline-none disabled:opacity-60"
            >
              {dsOs.length === 0 && <option value="">Chưa có hệ điều hành cho vùng này</option>}
              {dsOs.map((h) => (
                <option key={h.id} value={String(h.id)}>{h.name}</option>
              ))}
            </select>
            {loiOs && <p className="mt-1.5 text-xs text-red-700">{loiOs}</p>}
          </div>

          <div>
            <p className="mb-2.5 text-sm font-semibold text-chu">3. Chu kỳ thanh toán</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setChuKy('thang')}
                aria-pressed={chuKy === 'thang'}
                className={`cursor-pointer rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${chuKy === 'thang' ? LOP_CHON : LOP_THUONG}`}
              >
                <div>1 tháng</div>
                <div className="text-[11px] font-normal tabular-nums">{tien(goi.price_month)}</div>
              </button>
              <button
                type="button"
                onClick={() => setChuKy('nam')}
                aria-pressed={chuKy === 'nam'}
                className={`cursor-pointer rounded-lg border px-3 py-2.5 text-sm font-medium transition-colors ${chuKy === 'nam' ? LOP_CHON : LOP_THUONG}`}
              >
                <div>12 tháng</div>
                <div className="text-[11px] font-normal tabular-nums">
                  {tien(goi.price_year)}
                  {tietKiem && ` · rẻ hơn ${tietKiem.phanTram}%`}
                </div>
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="ngan-keo-hostname" className="mb-2 block text-sm font-semibold text-chu">4. Tên máy chủ (Hostname)</label>
            <input
              id="ngan-keo-hostname"
              type="text"
              value={hostname}
              onChange={(e) => setHostname(e.target.value.trim().toLowerCase())}
              spellCheck={false}
              className={`w-full rounded-lg border bg-white px-3.5 py-2.5 font-mono text-sm text-chu focus:outline-none ${
                hostnameDung ? 'border-vien-o focus:border-nhan' : 'border-red-400 focus:border-red-500'
              }`}
            />
            {!hostnameDung && (
              <p className="mt-1.5 text-xs text-red-700">
                Chỉ dùng chữ thường, số, dấu gạch ngang và dấu chấm (vd: web-1.congty.vn).
              </p>
            )}
          </div>
        </div>

        <div className="shrink-0 space-y-3 border-t border-vien bg-nen-nhat px-6 py-5">
          <div className="space-y-1.5 text-sm">
            <div className="flex justify-between text-chu-phu">
              <span>Tạm tính ({chuKy === 'nam' ? '12 tháng' : '1 tháng'})</span>
              <span className="font-mono tabular-nums">{tien(tamTinh)}</span>
            </div>
            {chuKy === 'nam' && tietKiem && (
              <div className="flex justify-between text-nhan">
                <span>Giá trả theo năm ({tietKiem.phanTram}%)</span>
                <span className="font-mono tabular-nums">-{tien(tietKiem.tien)}</span>
              </div>
            )}
            <div className="flex items-baseline justify-between border-t border-vien pt-2">
              <span className="font-semibold text-chu">Tổng cộng</span>
              <span className="font-mono text-xl font-bold tabular-nums text-chu">{tien(tong)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={bamDatMua}
            disabled={nguoi === undefined || (nguoi && !duDieuKien)}
            className="w-full cursor-pointer rounded-lg bg-nhan py-3 text-sm font-semibold text-white transition-colors hover:bg-nhan-dam disabled:cursor-not-allowed disabled:opacity-60"
          >
            {nguoi ? 'Xác nhận đặt mua VPS' : 'Đăng nhập / Đăng ký để đặt mua'}
          </button>
        </div>
      </aside>

      {moXacNhan && (
        <HopXacNhan
          goi={goi}
          vung={vungChon}
          os={osChon}
          chuKy={chuKy}
          hostname={hostname}
          tong={tong}
          onDong={() => setMoXacNhan(false)}
        />
      )}
    </div>
  );
}
