import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextRequest, NextResponse } from "next/server";

export const GUEST_COOKIE_NAME = "uq_guest_id";
export const ADMIN_COOKIE_NAME = "uq_admin_session";

function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "quadrant-admin";
}

function getSessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET || `uq-secret-${getAdminPassword()}`;
}

export function signAdminToken(): string {
  return crypto.createHmac("sha256", getSessionSecret()).update("admin-verified-v3").digest("hex");
}

export function verifyAdminPassword(input: string): boolean {
  const expected = Buffer.from(getAdminPassword());
  const actual = Buffer.from(input || "");
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export async function isAdminAuthenticated(req?: NextRequest): Promise<boolean> {
  let token = req?.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) {
    const cookieStore = await cookies();
    token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  }
  if (!token) return false;
  const expected = Buffer.from(signAdminToken());
  const actual = Buffer.from(token);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function attachAdminCookie(res: NextResponse): void {
  res.cookies.set(ADMIN_COOKIE_NAME, signAdminToken(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAdminCookie(res: NextResponse): void {
  res.cookies.set(ADMIN_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export interface ResolvedIdentity {
  ownerId: string;
  isGuest: boolean;
  newGuestId?: string;
}

export async function resolveOwnerIdentity(req?: NextRequest): Promise<ResolvedIdentity> {
  const headerUser = req?.headers.get("x-user-id")?.trim();
  if (headerUser && /^[a-zA-Z0-9._:@-]{3,128}$/.test(headerUser)) {
    return { ownerId: `user_${headerUser}`, isGuest: false };
  }

  let guestId = req?.cookies.get(GUEST_COOKIE_NAME)?.value;
  if (!guestId) {
    try {
      const cookieStore = await cookies();
      guestId = cookieStore.get(GUEST_COOKIE_NAME)?.value;
    } catch {
      guestId = undefined;
    }
  }

  if (guestId && /^guest_[a-zA-Z0-9-]{8,64}$/.test(guestId)) {
    return { ownerId: guestId, isGuest: true };
  }

  const created = `guest_${crypto.randomUUID()}`;
  return { ownerId: created, isGuest: true, newGuestId: created };
}

export function attachGuestCookie(res: NextResponse, identity: ResolvedIdentity): void {
  if (!identity.newGuestId) return;
  res.cookies.set(GUEST_COOKIE_NAME, identity.newGuestId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 180,
  });
}
