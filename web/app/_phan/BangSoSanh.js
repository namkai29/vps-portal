'use client';
// Bang so sanh: MOI GOI LA MOT COT, sinh bang goi.map — them bot goi trong CSDL thi bang
// tu them bot cot, khong co cot nao viet san. Dong chi tieu lay tu CHI_TIEU (thongSo.js),
// cung mot nguon voi the goi.
import { CoVung } from './BieuTuong';
import { tien } from './tien';
import { CHI_TIEU } from './thongSo';

const O_GOC = 'sticky left-0 z-10 px-5 text-left text-xs font-semibold text-chu-vua whitespace-nowrap';
const O_DAU = `${O_GOC} bg-white py-4`;
const O = 'py-4 px-4 text-sm text-chu-vua tabular-nums whitespace-nowrap';

export default function BangSoSanh({ goi, vung = [], onChon }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-vien bg-white">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-vien bg-[#F0F7FD]">
              <th scope="col" className={`${O_GOC} bg-[#F0F7FD] py-3.5`}>Gói dịch vụ</th>
              {goi.map((g) => (
                <th key={g.id} scope="col" className="whitespace-nowrap px-4 py-3.5 text-sm font-semibold text-chu">
                  {g.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDF4FA]">
            {CHI_TIEU.map((ct) => (
              <tr key={ct.ma} className="transition-colors hover:bg-[#F8FBFE]">
                <th scope="row" className={O_DAU}>{ct.ten}</th>
                {goi.map((g) => (
                  <td key={g.id} className={O}>
                    {/* O chu tu do: chen mot khoi hep ben trong de chu XUONG DONG. Dat
                        whitespace-normal thang tren <td> khong an thua — bang tu auto layout
                        se noi rong cot cho vua mot dong, day ca bang tran ra ngoai khung. */}
                    {ct.chu ? <span className="block max-w-[190px] whitespace-normal">{ct.doc(g)}</span> : ct.doc(g)}
                  </td>
                ))}
              </tr>
            ))}
            {vung.length > 0 && (
              <tr className="transition-colors hover:bg-[#F8FBFE]">
                <th scope="row" className={O_DAU}>Địa điểm</th>
                {goi.map((g) => (
                  <td key={g.id} className={O}>
                    <span className="inline-flex items-center gap-1.5">
                      {vung.map((v) => (
                        <CoVung key={v.id} vung={v} />
                      ))}
                    </span>
                  </td>
                ))}
              </tr>
            )}
            <tr className="transition-colors hover:bg-[#F8FBFE]">
              <th scope="row" className={O_DAU}>Đơn giá/tháng</th>
              {goi.map((g) => (
                <td key={g.id} className={`${O} font-mono font-semibold text-chu`}>{tien(g.price_month)}</td>
              ))}
            </tr>
            <tr className="transition-colors hover:bg-[#F8FBFE]">
              <th scope="row" className={O_DAU}>Đơn giá/năm</th>
              {goi.map((g) => (
                <td key={g.id} className={`${O} font-mono`}>{tien(g.price_year)}</td>
              ))}
            </tr>
            <tr>
              <th scope="row" className={O_DAU}>Hành động</th>
              {goi.map((g) => (
                <td key={g.id} className={O}>
                  <button
                    type="button"
                    onClick={() => onChon(g)}
                    className="cursor-pointer text-sm font-medium text-nhan hover:text-nhan-dam"
                  >
                    Cấu hình
                  </button>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
