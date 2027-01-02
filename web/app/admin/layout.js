'use client';
// Bo cuc rieng cua khu quan tri: thanh ben trai + vung noi dung. Header/Footer cua trang
// ban hang da tu an o moi duong bat dau bang '/admin' (xem _phan/Header.js).
// Man dang nhap dung NGOAI khung nay: chua co phien thi chua co thanh ben de hien.
import { usePathname } from 'next/navigation';
import Canh from './_phan/Canh';
import ThanhBen from './_phan/ThanhBen';

export default function BoCucQuanTri({ children }) {
  const duong = usePathname();

  if (duong === '/admin/dang-nhap') return children;

  return (
    <Canh>
      {(nguoi) => (
        <div className="min-h-screen bg-nen-nhat">
          <ThanhBen nguoi={nguoi} />
          <main className="min-w-0 px-5 pb-14 pt-20 sm:px-8 lg:pl-[280px] lg:pr-8 lg:pt-10">
            <div className="mx-auto w-full max-w-7xl">{children}</div>
          </main>
        </div>
      )}
    </Canh>
  );
}
