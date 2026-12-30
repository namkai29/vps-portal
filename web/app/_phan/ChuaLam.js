// Lien ket toi trang chua lam: de san cho thay hinh hai ca trang, nhung KHONG bam duoc.
// Chi lam mo (opacity) nen dung duoc ca tren nen sang lan nen toi, mau chu giu theo cho dat.
// Mo trang nao thi doi dung mot <ChuaLam> thanh <a> cua trang do.
export default function ChuaLam({ children, className = '' }) {
  return (
    <span
      title="Đang dựng"
      aria-disabled="true"
      className={`cursor-not-allowed select-none opacity-50 ${className}`}
    >
      {children}
    </span>
  );
}
