"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import pool from "@/lib/db";
import {
  hashPassword,
  verifyPassword,
  generateToken,
  verifyToken,
  UserPayload,
} from "@/lib/auth";

interface AuthResult {
  error?: string;
  user?: { id: number; email: string; name: string };
}

export async function signup(formData: FormData): Promise<AuthResult> {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!name || !email || !password) {
    return { error: "Tüm alanlar zorunludur" };
  }

  if (password.length < 6) {
    return { error: "Şifre en az 6 karakter olmalı" };
  }

  try {
    const existingUser = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    if (existingUser.rows.length > 0) {
      return { error: "Bu email zaten kullanılıyor" };
    }

    const passwordHash = await hashPassword(password);

    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
      [name, email.toLowerCase(), passwordHash]
    );

    const user = result.rows[0];

    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    const cookieStore = await cookies();
    cookieStore.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return { user: { id: user.id, email: user.email, name: user.name } };
  } catch (error) {
    console.error("Signup error:", error);
    return { error: "Kayıt sırasında bir hata oluştu" };
  }
}

export async function login(formData: FormData): Promise<AuthResult> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "Email ve şifre gerekli" };
  }

  try {
    const result = await pool.query(
      "SELECT id, name, email, password_hash FROM users WHERE email = $1",
      [email.toLowerCase()]
    );

    if (result.rows.length === 0) {
      return { error: "Geçersiz email veya şifre" };
    }

    const user = result.rows[0];
    const isValidPassword = await verifyPassword(password, user.password_hash);

    if (!isValidPassword) {
      return { error: "Geçersiz email veya şifre" };
    }

    const token = generateToken({
      id: user.id,
      email: user.email,
      name: user.name,
    });

    const cookieStore = await cookies();
    cookieStore.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return { user: { id: user.id, email: user.email, name: user.name } };
  } catch (error) {
    console.error("Login error:", error);
    return { error: "Giriş sırasında bir hata oluştu" };
  }
}

export async function logout(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete("auth_token");
  redirect("/");
}

export async function getCurrentUser(): Promise<UserPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;

  if (!token) {
    return null;
  }

  return verifyToken(token);
}
