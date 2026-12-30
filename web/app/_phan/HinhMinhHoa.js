// Hinh minh hoa ve bang SVG thay cho anh chup / mo hinh 3D cua mau (do an khong dung anh
// cua ben khac). Mot thanh phan, nhieu kieu: 'hero' | 'global' | 'storage' | 'doi-ngu'.

function Tu({ x, y, rong = 120, cao = 220, so = 6, mau = '#0369A1' }) {
  // Mot tu may chu: khung + cac khay may xep chong, moi khay co den bao.
  const khay = (cao - 24) / so;
  return (
    <g>
      <rect x={x} y={y} width={rong} height={cao} rx="10" fill="#FFFFFF" stroke="#BFDDF3" strokeWidth="2" />
      <rect x={x + 8} y={y + 8} width={rong - 16} height="6" rx="3" fill="#DCEBF7" />
      {Array.from({ length: so }, (_, i) => (
        <g key={i}>
          <rect x={x + 10} y={y + 20 + i * khay} width={rong - 20} height={khay - 6} rx="4" fill="#F0F7FD" stroke="#D4E8F8" />
          <rect x={x + 18} y={y + 20 + i * khay + (khay - 6) / 2 - 1.5} width={rong * 0.4} height="3" rx="1.5" fill="#C9E0F2" />
          <circle cx={x + rong - 22} cy={y + 20 + i * khay + (khay - 6) / 2} r="2.6" fill={i % 3 === 1 ? '#38BDF8' : mau} />
          <circle cx={x + rong - 32} cy={y + 20 + i * khay + (khay - 6) / 2} r="2.6" fill="#7DD3FC" opacity="0.7" />
        </g>
      ))}
    </g>
  );
}

function O({ x, y, so = 4 }) {
  // Chong o dia cho VPS Storage
  return (
    <g>
      {Array.from({ length: so }, (_, i) => (
        <g key={i} transform={`translate(${x} ${y - i * 34})`}>
          <ellipse cx="80" cy="34" rx="80" ry="20" fill="#DCEEFB" stroke="#BFDDF3" strokeWidth="2" />
          <rect x="0" y="14" width="160" height="20" fill="#DCEEFB" />
          <ellipse cx="80" cy="14" rx="80" ry="20" fill="#FFFFFF" stroke="#BFDDF3" strokeWidth="2" />
          <circle cx="132" cy="24" r="3" fill={i === so - 1 ? '#38BDF8' : '#0369A1'} />
        </g>
      ))}
    </g>
  );
}

function QuaCau({ cx, cy, r }) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 16} fill="#E0F2FE" opacity="0.7" />
      <circle cx={cx} cy={cy} r={r} fill="#FFFFFF" stroke="#7CC2EC" strokeWidth="2" />
      <ellipse cx={cx} cy={cy} rx={r * 0.45} ry={r} fill="none" stroke="#93CCF0" strokeWidth="1.6" />
      <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.38} fill="none" stroke="#93CCF0" strokeWidth="1.6" />
      <line x1={cx - r} y1={cy} x2={cx + r} y2={cy} stroke="#93CCF0" strokeWidth="1.6" />
      <line x1={cx} y1={cy - r} x2={cx} y2={cy + r} stroke="#93CCF0" strokeWidth="1.6" />
      <ellipse cx={cx} cy={cy} rx={r * 1.55} ry={r * 0.42} fill="none" stroke="#38BDF8" strokeWidth="2" opacity="0.6" transform={`rotate(-12 ${cx} ${cy})`} />
    </g>
  );
}

function Nhan({ x, y, chu }) {
  const rong = Math.max(90, chu.length * 7.4 + 28);
  return (
    <g>
      <rect x={x - rong / 2} y={y} width={rong} height="28" rx="14" fill="#0F2942" />
      <text x={x} y={y + 18.5} textAnchor="middle" fontSize="12.5" fontWeight="600" fill="#FFFFFF" fontFamily="inherit">
        {chu}
      </text>
    </g>
  );
}

function CanhHero({ vung }) {
  const trai = vung[0]?.name ?? 'Ukraine';
  const phai = vung[1]?.name ?? 'Hà Lan';
  return (
    <svg viewBox="0 0 1200 430" preserveAspectRatio="xMidYMid meet" className="h-full w-full" role="img" aria-label={`Hạ tầng máy chủ kết nối ${trai} và ${phai}`}>
      <defs>
        <linearGradient id="hero-san" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F6FBFF" />
          <stop offset="1" stopColor="#DCEEFB" />
        </linearGradient>
      </defs>
      <polygon points="150,400 1050,400 960,300 240,300" fill="url(#hero-san)" stroke="#CBE2F5" strokeWidth="2" />
      <Tu x={250} y={110} rong={130} cao={230} so={7} />
      <Tu x={395} y={140} rong={110} cao={200} so={6} />
      <Tu x={820} y={110} rong={130} cao={230} so={7} />
      <Tu x={695} y={140} rong={110} cao={200} so={6} />
      <QuaCau cx={600} cy={175} r={62} />
      <path d="M315 110 C 360 20, 500 30, 560 120" fill="none" stroke="#38BDF8" strokeWidth="2.4" className="net-chay" />
      <path d="M885 110 C 840 20, 700 30, 640 120" fill="none" stroke="#38BDF8" strokeWidth="2.4" className="net-chay" />
      <path d="M450 140 C 480 80, 540 80, 570 130" fill="none" stroke="#0369A1" strokeWidth="1.6" opacity="0.5" className="net-chay" />
      <path d="M750 140 C 720 80, 660 80, 630 130" fill="none" stroke="#0369A1" strokeWidth="1.6" opacity="0.5" className="net-chay" />
      {[[360, 46], [500, 50], [700, 50], [840, 46]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6" fill="#0369A1" stroke="#FFFFFF" strokeWidth="2" />
      ))}
      <Nhan x={315} y={358} chu={trai} />
      <Nhan x={885} y={358} chu={phai} />
    </svg>
  );
}

function CanhSanPham({ kieu }) {
  return (
    <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <pattern id={`luoi-${kieu}`} width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="#D8E8F6" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="560" height="320" fill={`url(#luoi-${kieu})`} />
      {kieu === 'storage' ? (
        <>
          <O x={80} y={210} so={4} />
          <O x={300} y={230} so={3} />
          <path d="M240 120 C 270 80, 320 80, 360 130" fill="none" stroke="#38BDF8" strokeWidth="2.4" className="net-chay" />
        </>
      ) : kieu === 'doi-ngu' ? (
        <>
          <QuaCau cx={280} cy={160} r={78} />
          <Tu x={60} y={80} rong={100} cao={180} so={5} />
          <Tu x={400} y={80} rong={100} cao={180} so={5} />
          <path d="M160 120 C 190 70, 220 80, 215 130" fill="none" stroke="#38BDF8" strokeWidth="2.4" className="net-chay" />
          <path d="M400 120 C 370 70, 340 80, 345 130" fill="none" stroke="#38BDF8" strokeWidth="2.4" className="net-chay" />
        </>
      ) : (
        <>
          <Tu x={90} y={50} rong={130} cao={230} so={7} />
          <Tu x={240} y={80} rong={110} cao={200} so={6} />
          <Tu x={370} y={50} rong={130} cao={230} so={7} />
        </>
      )}
    </svg>
  );
}

export default function HinhMinhHoa({ kieu = 'global', vung = [] }) {
  if (kieu === 'hero') return <CanhHero vung={vung} />;
  return <CanhSanPham kieu={kieu} />;
}
