import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { readEnvironment } from "../../config/environment.js";

export async function hashPassword(password) {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(password, hashedPassword) {
  return bcrypt.compare(password, hashedPassword);
}

export function signToken(payload) {
  const { jwtSecret } = readEnvironment();
  if (!jwtSecret || jwtSecret.length < 32) throw new Error("JWT_SECRET deve ter pelo menos 32 caracteres.");
  return jwt.sign(payload, jwtSecret, { expiresIn: "8h" });
}
