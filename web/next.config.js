/** @type {import('next').NextConfig} */
module.exports = {
  // Trinh duyet chi noi chuyen voi mot ten mien: /api/* duoc day thang sang thung api,
  // giu nguyen tien to /api dung nhu thiet ke API. Nho vay khong phai mo CORS.
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.API_URL ?? 'http://api:4000'}/api/:path*`,
      },
    ];
  },
};
