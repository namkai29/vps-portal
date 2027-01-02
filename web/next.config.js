/** @type {import('next').NextConfig} */
module.exports = {
  // Trinh duyet chi noi chuyen voi mot ten mien: /api/* duoc day thang sang thung api,
  // giu nguyen tien to /api dung nhu thiet ke API. Nho vay khong phai mo CORS.
  async redirects() {
    // Hai duong tinh cu, giu lai de lien ket da phat ra ngoai khong chet. 308 = vinh vien.
    return [
      { source: '/vps-global', destination: '/vps/global', permanent: true },
      { source: '/vps-storage', destination: '/vps/storage', permanent: true },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.API_URL ?? 'http://api:4000'}/api/:path*`,
      },
    ];
  },
};
