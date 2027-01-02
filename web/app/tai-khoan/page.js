'use client';
// Trang chu khu khach. Chi hien nhung gi CO THAT: ten va email lay tu /api/auth/me.
// Bon o thong ke va hai khoi ben duoi chua co API nao dung sau, nen de trong co chu thich —
// moi viec nho GD3 hoan thanh se thay dung mot cho o day bang so that.
import TheSo from './_phan/TheSo';
import { dungNguoiKhach } from './_phan/NguoiDung';

function KhoiTrong({ tieuDe, cau }) {
  return (
    <section className="rounded-xl border border-vien bg-white p-5">
      <h2 className="font-display text-[17px] font-bold text-chu">{tieuDe}</h2>
      <p className="mt-6 text-center text-sm text-chu-nhat">{cau}</p>
      <div className="mt-4 flex justify-center">
        <a
          href="/"
          className="rounded-lg border border-vien-o px-4 py-2 text-sm font-semibold text-nhan transition-colors hover:border-vien-dam"
        >
          Xem gói VPS
        </a>
      </div>
    </section>
  );
}

export default function TrangChuKhach() {
  const nguoi = dungNguoiKhach(); // lop canh da hoi /api/auth/me, lay lai chu khong hoi them

  return (
    <>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-chu sm:text-[28px]">
          Xin chào, {nguoi?.fullName ?? ''}
        </h1>
        <p className="mt-1 font-mono text-sm text-chu-phu">{nguoi?.email ?? ''}</p>
      </div>

      <div id="o-thong-ke" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <TheSo bieuTuong="server" nhan="Máy chủ" />
        <TheSo bieuTuong="file-text" nhan="Đơn hàng" />
        <TheSo bieuTuong="credit-card" nhan="Hoá đơn chưa trả" />
        <TheSo bieuTuong="tag" nhan="Số dư ví" />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <KhoiTrong tieuDe="Máy chủ của tôi" cau="Chưa có máy chủ nào." />
        <KhoiTrong tieuDe="Đơn hàng gần đây" cau="Chưa có đơn hàng nào." />
      </div>
    </>
  );
}
