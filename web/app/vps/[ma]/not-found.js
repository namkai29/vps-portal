// Ma nhom la hoac nhom dang tam dung: trang 404 cua khu san pham.
export default function KhongThayNhom() {
  return (
    <main className="mx-auto max-w-7xl px-5 py-24 text-center">
      <h1 className="font-display text-3xl font-bold text-chu">Không tìm thấy nhóm sản phẩm này</h1>
      <p className="mt-3 text-chu-phu">Nhóm có thể đã ngừng bán hoặc đường dẫn gõ sai.</p>
      <a href="/" className="mt-6 inline-block rounded-lg bg-nhan px-5 py-2.5 text-sm font-semibold text-white">Về trang chủ</a>
    </main>
  );
}
