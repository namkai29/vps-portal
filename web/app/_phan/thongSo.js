// Mot cho duy nhat dinh nghia cach doc thong so cua mot goi.
// The goi, bang so sanh, ngan keo cau hinh va o tong hop o dau trang deu dung chung file nay,
// nen khong co hai noi tu tinh lech nhau.

// O cung tu 1000 GB tro len doc theo TB cho de nhin (250 GB, 500 GB, 1 TB, 2 TB).
function docDia(gb) {
  const so = Number(gb);
  if (so >= 1000 && so % 1000 === 0) return `${so / 1000} TB`;
  return `${so} GB`;
}

// Bang thong ban theo toc do cong chu khong theo luu luong: cot `bandwidth` la CHU do quan
// tri go, hien nguyen van, nen khong co ham doc rieng cho no.

export const CHI_TIEU = [
  { ma: 'cpu', ten: 'CPU', doc: (g) => `${g.vcpu} vCPU` },
  { ma: 'ram', ten: 'RAM', doc: (g) => `${g.ram_mb / 1024} GB` },
  { ma: 'dia', ten: 'Ổ cứng', doc: (g) => `${docDia(g.disk_gb)} NVMe` },
  // `chu: true` = o nay la chu tu do, khong phai con so: bang so sanh cho no xuong dong
  // thay vi keo rong ca bang.
  { ma: 'bang-thong', ten: 'Băng thông', doc: (g) => g.bandwidth, chu: true },
];

// Ten hien thi cua tung dong san pham (cot product_line trong CSDL).
export const DONG = {
  global: { ten: 'VPS Global', duong: '/vps-global' },
  storage: { ten: 'VPS Storage', duong: '/vps-storage' },
};

// Gia thap nhat cua mot nhom goi — dung cho chu "Tu ...d/thang".
export function giaThapNhat(goi) {
  if (goi.length === 0) return null;
  return Math.min(...goi.map((g) => Number(g.price_month)));
}

// Chu bang thong chung cua mot nhom goi. Ca nhom cung mot chuoi thi tra chuoi do; moi goi
// mot kieu, hoac nhom rong, thi tra null — noi goi hieu la "theo tung goi".
export function bangThongChung(goi) {
  if (goi.length === 0) return null;
  const dau = String(goi[0].bandwidth ?? '').trim();
  if (!dau) return null;
  return goi.every((g) => String(g.bandwidth ?? '').trim() === dau) ? dau : null;
}

// Tach chu bang thong o dau cham giua: "300 Mbps · khong gioi han" -> ngan + giai thich.
// Chi o thong ke trang chu dung, vi cho do co mot dong in to can that ngan. Khong co dau
// cham giua thi giai thich de rong, noi goi tu lo chu thay the.
export function tachBangThong(chu) {
  const [ngan, ...con] = String(chu).split('·');
  return { ngan: ngan.trim(), giaiThich: con.join('·').trim() };
}

// Khoang dung luong o cung cua mot nhom goi, vd "250 GB – 2 TB".
export function khoangDia(goi) {
  if (goi.length === 0) return null;
  const so = goi.map((g) => Number(g.disk_gb));
  const nho = Math.min(...so);
  const lon = Math.max(...so);
  return nho === lon ? docDia(nho) : `${docDia(nho)} – ${docDia(lon)}`;
}

// Tra nam so voi tra 12 thang le: chenh lech lay tu chinh hai cot gia, khong dat san phan tram.
export function tietKiemNam(g) {
  const le = Number(g.price_month) * 12;
  const nam = Number(g.price_year);
  if (!(le > nam)) return null;
  return { tien: le - nam, phanTram: Math.round(((le - nam) / le) * 100) };
}
