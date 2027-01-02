'use client';
// Bo cuc khu khach: thanh ben trai + dai dau trang + vung noi dung. Header/Footer cua trang
// ban hang da tu an o moi duong bat dau bang '/tai-khoan' (xem _phan/Header.js).
import Canh from './_phan/Canh';
import DauTrang from './_phan/DauTrang';
import { ChoNguoiDung } from './_phan/NguoiDung';
import ThanhBen from './_phan/ThanhBen';

export default function BoCucKhach({ children }) {
  return (
    <Canh>
      {(nguoi) => (
        <div className="min-h-screen bg-nen-nhat">
          <ThanhBen nguoi={nguoi} />
          <DauTrang nguoi={nguoi} />
          <main className="min-w-0 px-5 pb-14 pt-7 sm:px-8 lg:pl-[304px] lg:pr-8">
            <div className="mx-auto w-full max-w-7xl">
              <ChoNguoiDung nguoi={nguoi}>{children}</ChoNguoiDung>
            </div>
          </main>
        </div>
      )}
    </Canh>
  );
}
