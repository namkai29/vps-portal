// Dau moi man quan tri: ten man + mot dong noi man nay lam gi.
export default function DauTrang({ tieuDe, moTa }) {
  return (
    <div className="mb-7">
      <h1 className="font-display text-2xl font-bold tracking-tight text-chu sm:text-[28px]">{tieuDe}</h1>
      {moTa && <p className="mt-1.5 text-sm leading-relaxed text-chu-phu">{moTa}</p>}
    </div>
  );
}
