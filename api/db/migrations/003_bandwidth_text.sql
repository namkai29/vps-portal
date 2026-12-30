-- Bang thong doi tu con so luu luong sang CHU do quan tri go.
-- Ly do: cong ban theo toc do cong (300 Mbps, khong gioi han luu luong) nen khong con con so
-- TB/thang nao de luu; day la chu quang cao cho khach doc, khong phai tai nguyen cap phat.
ALTER TABLE plans
  CHANGE COLUMN bandwidth_tb bandwidth VARCHAR(80) NOT NULL DEFAULT '';

-- BAT BUOC: doi DECIMAL sang VARCHAR thi MySQL giu nguyen gia tri cu thanh chuoi "1.00",
-- "2.00"... Khong co cau nay la trang hien "1.00" o o bang thong.
UPDATE plans SET bandwidth = '300 Mbps · không giới hạn băng thông';
