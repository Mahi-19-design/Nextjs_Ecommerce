import type { UserRole } from "@/types/order";
import { ForbiddenError, UnauthorizedError } from "@/lib/errors";

export interface SessionActor {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
}

/**
 * Returns the authenticated session user or null.
 * Phase 3 wires this directly to Auth.js `auth()`.
 */
export async function getCurrentUser(): Promise<SessionActor | null> {
  return null;
}

export async function requireUser(): Promise<SessionActor> {
  const user = await getCurrentUser();
  if (!user) {
    throw new UnauthorizedError("Please log in to continue.");
  }
  return user;
}

export async function requireAdmin(): Promise<SessionActor> {
  const user = await requireUser();
  if (user.role !== "ADMIN") {
    throw new ForbiddenError("Administrator access required.");
  }
  return user;
}
