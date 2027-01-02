// Trang san pham cua MOT nhom: /vps/<ma>. Moi chu quang cao doc tu CSDL, khong con viet cung
// trong ma nhu hai trang vps-global / vps-storage cu.
// Day la server component: hoi API ngay tren may chu de ma la hoac nhom dang tat tra DUNG
// ma HTTP 404 (notFound), khong phai trang 200 ghi chu "khong tim thay". Phan tuong tac
// (chon goi, ngan keo) van nam trong TrangSanPham la client component.
import { notFound } from 'next/navigation';
import TrangSanPham from '../../_phan/TrangSanPham';

// Nhom bat/tat trong /admin phai co hieu luc ngay: khong dung san luc build, khong luu dem.
export const dynamic = 'force-dynamic';

const API = process.env.API_URL ?? 'http://api:4000';

// Chi lay nhom DANG BAN (duong cong khai da loc is_active = 1).
async function timNhom(ma) {
  const r = await fetch(`${API}/api/catalog/groups`, { cache: 'no-store' });
  if (!r.ok) throw new Error(`catalog/groups tra ${r.status}`);
  const { groups } = await r.json();
  return groups.find((n) => n.code === ma) ?? null;
}

export async function generateMetadata({ params }) {
  const { ma } = await params;
  const nhom = await timNhom(ma);
  return { title: nhom ? `${nhom.name} — VPS Portal` : 'Không tìm thấy — VPS Portal' };
}

export default async function TrangNhom({ params }) {
  const { ma } = await params;
  const nhom = await timNhom(ma);
  if (!nhom) notFound();
  return <TrangSanPham nhom={nhom} />;
}
