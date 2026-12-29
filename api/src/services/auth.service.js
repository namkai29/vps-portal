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
const SO_BYTE_TOKEN = 32;

// Bam cua mot chuoi ngau nhien khong ai biet. Dung de so sanh gia khi email khong co that,
// cho hai truong hop ton thoi gian bang nhau — ke do khong the nhin do tre ma biet
// email nao da dang ky.
const BAM_GIA = bcrypt.hashSync(crypto.randomBytes(32).toString('hex'), VONG_BAM);

function gonUser(u) {
  return { id: u.id, email: u.email, fullName: u.full_name, role: u.role };
}

/** Bam refresh token de doi chieu voi CSDL. SHA-256 du nhanh vi token da la 32 byte ngau nhien. */
function bamToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function taoAccessToken(u) {
  return jwt.sign(
    { sub: String(u.id), role: u.role },
    config.jwt.secret,
    { expiresIn: config.jwt.accessTtl },
  );
}

/** Sinh refresh token moi, luu BAN BAM vao CSDL va tra token goc cho khach. */
async function capRefreshToken({ userId, ip, userAgent }, conn) {
  const token = crypto.randomBytes(SO_BYTE_TOKEN).toString('hex');
  await refreshTokenModel.create({
    userId,
    tokenHash: bamToken(token),
    ttlDays: config.jwt.refreshTtlDays,
    ip,
    userAgent,
  }, conn);
  return token;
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

  const accessToken = taoAccessToken(u);
  // Gui cho khach token goc, CSDL chi giu ban bam: lo CSDL thi khong ai dung lai phien duoc.
  const refreshToken = await capRefreshToken({ userId: u.id, ip, userAgent });

  return { accessToken, refreshToken, user: gonUser(u) };
}

/**
 * Doi refresh token cu lay mot CAP token moi, dong thoi thu hoi token cu (xoay token).
 * Nho vay token bi danh cap ma dung lai sau khi chu that da doi thi khong con gia tri.
 * Ca ba viec nam trong mot giao dich: hong giua chung thi khach van giu token cu dung duoc.
 */
async function refresh({ refreshToken, ip = null, userAgent = null }) {
  const phienSai = () => loi(401, 'Phien dang nhap khong hop le');
  if (typeof refreshToken !== 'string' || refreshToken.length !== SO_BYTE_TOKEN * 2)
    throw phienSai();

  const bamCu = bamToken(refreshToken);
  return await db.tx(async (conn) => {
    const dong = await refreshTokenModel.findLive(bamCu, conn);
    if (!dong) throw phienSai();

    const u = await userModel.findById(dong.user_id, conn);
    if (!u) throw phienSai();
    if (u.status !== 'active') throw loi(403, 'Tai khoan dang bi khoa');

    // Thu hoi truoc khi cap token moi, va chi di tiep khi chinh luot nay thu hoi duoc:
    // hai yeu cau cung chay mot token thi ben thua nhan 0 va bi tu choi.
    if ((await refreshTokenModel.revoke(bamCu, conn)) !== 1) throw phienSai();

    const moi = await capRefreshToken({ userId: u.id, ip, userAgent }, conn);
    return { accessToken: taoAccessToken(u), refreshToken: moi, user: gonUser(u) };
  });
}

/**
 * Dang xuat: thu hoi dung phien dang cam token nay, cac may khac van dang nhap binh thuong.
 * Token sai hoac da thu hoi cung tra 200 voi revoked = 0 — khong de ai do dem thu
 * ma biet token nao con song.
 */
async function logout({ refreshToken }) {
  if (typeof refreshToken !== 'string' || refreshToken.length !== SO_BYTE_TOKEN * 2)
    return { revoked: 0 };
  return { revoked: await refreshTokenModel.revoke(bamToken(refreshToken)) };
}

/**
 * Doi mat khau. Phai nhap dung mat khau cu — chan nguoi muon tien may dang mo san.
 * Doi xong thu hoi TAT CA phien: ke dang cam token cu bi day ra, ke ca chinh may nay.
 */
async function changePassword({ userId, oldPassword, newPassword }) {
  const u = await userModel.findByIdWithHash(userId);
  if (!u) throw loi(404, 'Khong thay tai khoan');
  if (!(await bcrypt.compare(oldPassword, u.password_hash)))
    throw loi(400, 'Mat khau cu khong dung');
  if (newPassword === oldPassword) throw loi(400, 'Mat khau moi phai khac mat khau cu');

  const passwordHash = await bcrypt.hash(newPassword, VONG_BAM);
  return await db.tx(async (conn) => {
    await userModel.updatePassword(userId, passwordHash, conn);
    return { revoked: await refreshTokenModel.revokeAllOfUser(userId, conn) };
  });
}

module.exports = { register, login, refresh, logout, changePassword, gonUser };
