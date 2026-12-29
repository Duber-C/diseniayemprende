import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "dye_admin";
const DURACION_S = 60 * 60 * 8;

const hash = (v: string) => createHash("sha256").update(v).digest();

/** La firma depende de la contraseña: al cambiarla en Vercel se cierran todas las sesiones. */
function firmar(expira: string) {
  return createHmac("sha256", hash(`dye-sesion:${process.env.ADMIN_PASSWORD}`)).update(expira).digest("base64url");
}

export const hayContrasena = () => Boolean(process.env.ADMIN_PASSWORD);

export function contrasenaCorrecta(intento: string) {
  return hayContrasena() && timingSafeEqual(hash(intento), hash(process.env.ADMIN_PASSWORD!));
}

export async function abrirSesion() {
  const expira = String(Date.now() + DURACION_S * 1000);
  (await cookies()).set(COOKIE, `${expira}.${firmar(expira)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: DURACION_S,
  });
}

export async function cerrarSesion() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
}

export async function esAdmin() {
  if (!hayContrasena()) return false;
  const [expira, firma] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!expira || !firma || !(Number(expira) > Date.now())) return false;
  return timingSafeEqual(hash(firma), hash(firmar(expira)));
}
