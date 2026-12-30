// Gia tu may chu ve dang chuoi "89000.00" (cot DECIMAL). Doi sang 89.000d de doc.
export function tien(chuoi) {
  return `${Number(chuoi).toLocaleString('vi-VN')}đ`;
}
