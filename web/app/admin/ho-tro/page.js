// Man "Hỗ trợ" — chua dung. Xem _phan/ManChoDung.js.
import ManChoDung from '../_phan/ManChoDung';

export default function QuanTriHoTro() {
  return (
    <ManChoDung
      tieuDe="Hỗ trợ"
      moTa="Ticket khách gửi và các lượt trả lời hai chiều."
      bang={['tickets', 'ticket_replies']}
    />
  );
}
