// O thong ke tren bang dieu khien khach. CHUA CO API thi khong truyen `so`: o tu hien dau gach
// va chu "đang dựng", KHONG hien so 0 gia. Viec GD3 nao xong thi truyen `so` that vao la o sang.
import BieuTuong from '../../_phan/BieuTuong';
import ChuaLam from '../../_phan/ChuaLam';

export default function TheSo({ bieuTuong, nhan, so }) {
  const coSo = so !== undefined && so !== null;

  const than = (
    <div className="flex items-center gap-4 rounded-xl border border-vien bg-white p-4">
      <span className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-nhan text-white">
        <BieuTuong ten={bieuTuong} className="h-7 w-7" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-sm text-chu-phu">{nhan}</p>
        {coSo ? (
          <p className="font-display text-3xl font-bold leading-tight text-nhan">{so}</p>
        ) : (
          <>
            <p className="font-display text-3xl font-bold leading-tight text-chu-mo">—</p>
            <p className="text-[11px] text-chu-mo">đang dựng</p>
          </>
        )}
      </div>
    </div>
  );

  return coSo ? than : <ChuaLam className="block">{than}</ChuaLam>;
}
