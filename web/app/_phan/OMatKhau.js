'use client';
// O mat khau co nut con mat. Trang an/hien nam GON trong o nay, nen trang dung no
// khong phai them state nao — trang van tu giu gia tri qua value / onChange.
import { useState } from 'react';
import BieuTuong from './BieuTuong';

export default function OMatKhau({ id, value, onChange, placeholder, autoComplete, required = true }) {
  const [hien, setHien] = useState(false);
  return (
    <div className="relative">
      <input
        id={id}
        type={hien ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="w-full rounded-lg border border-vien-o bg-white py-2.5 pl-4 pr-11 text-sm text-chu placeholder:text-chu-mo focus:border-nhan focus:outline-none"
      />
      <button
        type="button"
        onClick={() => setHien((v) => !v)}
        aria-label={hien ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
        className="absolute right-2 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center text-chu-nhat hover:text-chu"
      >
        <BieuTuong ten={hien ? 'eye-off' : 'eye'} className="h-4 w-4" />
      </button>
    </div>
  );
}
