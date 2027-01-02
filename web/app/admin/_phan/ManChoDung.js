// Khung chung cho nhung man chua dung xong. Noi thang la dang dung va ke ten bang CSDL
// man do se doc, de khong ai nham no la man hong.
import DauTrang from './DauTrang';

export default function ManChoDung({ tieuDe, moTa, bang = [] }) {
  return (
    <>
      <DauTrang tieuDe={tieuDe} moTa={moTa} />
      <div className="rounded-2xl border border-dashed border-vien-o bg-white p-8">
        <p className="font-display text-lg font-bold text-chu">Màn hình đang dựng</p>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-chu-phu">
          Chức năng của màn này làm ở đợt sau theo lộ trình. Khung điều hướng và lớp chặn quyền
          thì đã chạy thật.
        </p>
        {bang.length > 0 && (
          <div className="mt-5 border-t border-vien-nhat pt-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-chu-nhat">Bảng CSDL sẽ dùng</p>
            <ul className="mt-2 flex flex-wrap gap-2">
              {bang.map((b) => (
                <li key={b} className="rounded-md bg-nen-xanh px-2.5 py-1 font-mono text-[13px] text-chu-phu">
                  {b}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </>
  );
}
