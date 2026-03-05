import bcrypt from "bcryptjs";

const DEFAULT_ROUNDS = 12;

function getSaltRounds() {
  const configured = Number(process.env.BCRYPT_SALT_ROUNDS);
  if (Number.isFinite(configured) && configured >= 8) {
    return Math.floor(configured);
  }
  return DEFAULT_ROUNDS;
}

export async function hashPassword(password) {
  return bcrypt.hash(password, getSaltRounds());
}

export async function verifyPassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}
