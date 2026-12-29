'use strict';
// Nghiep vu xac thuc. Khong viet SQL, khong doc req/res — hai thu do o model va controller.
const crypto = require('node:crypto');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const config = require('../config');
const db = require('../../db/mysql');
const { loi } = require('../middlewares/error.mw');
const userModel = require('../models/user.model');
const walletModel = require('../models/wallet.model');
const refreshTokenModel = require('../models/refreshToken.model');

const VONG_BAM = 12;

// Bam cua mot chuoi ngau nhien khong ai biet. Dung de so sanh gia khi email khong co that,
// cho hai truong hop ton thoi gian bang nhau — ke do khong the nhin do tre ma biet
// email nao da dang ky.
const BAM_GIA = bcrypt.hashSync(crypto.randomBytes(32).toString('hex'), VONG_BAM);

function gonUser(u) {
  return { id: u.id, email: u.email, fullName: u.full_name, role: u.role };
}

/** Dang ky. Tai khoan va vi sinh ra trong MOT giao dich: khong bao gio co khach khong vi. */
async function register({ email, password, fullName, phone = null }) {
  const passwordHash = await bcrypt.hash(password, VONG_BAM);
  try {
    return await db.tx(async (conn) => {
      const userId = await userModel.create({ email, passwordHash, fullName, phone }, conn);
      await walletModel.create({ userId }, conn);
      return { userId };
    });
  } catch (e) {
    // Khoa UNIQUE tren email moi la cho chan trung chac chan: hai nguoi bam dang ky cung
    // mot luc ma chi kiem truoc bang SELECT thi van lot ca hai.
    if (e.code === 'ER_DUP_ENTRY') throw loi(409, 'Email nay da duoc dung');
    throw e;
  }
}

/** Dang nhap. Tra ve access token ngan han va refresh token dai han. */
async function login({ email, password, ip = null, userAgent = null }) {
  const saiThongTin = () => loi(401, 'Email hoac mat khau khong dung');
  const u = await userModel.findByEmail(email);
  if (!u) {
    await bcrypt.compare(password, BAM_GIA);
    throw saiThongTin();
  }
  if (!(await bcrypt.compare(password, u.password_hash))) throw saiThongTin();
  if (u.status !== 'active') throw loi(403, 'Tai khoan dang bi khoa');

  const accessToken = jwt.sign(
    { sub: String(u.id), role: u.role },
    config.jwt.secret,
    { expiresIn: config.jwt.accessTtl },
  );

  // Gui cho khach token goc, CSDL chi giu ban bam: lo CSDL thi khong ai dung lai phien duoc.
  const refreshToken = crypto.randomBytes(32).toString('hex');
  await refreshTokenModel.create({
    userId: u.id,
    tokenHash: crypto.createHash('sha256').update(refreshToken).digest('hex'),
    ttlDays: config.jwt.refreshTtlDays,
    ip,
    userAgent,
  });

  return { accessToken, refreshToken, user: gonUser(u) };
}

module.exports = { register, login, gonUser };
