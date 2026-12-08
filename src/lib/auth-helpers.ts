import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { UserRole } from "@/models/User";

export type SessionUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
};

export async function getSessionUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  return session.user;
}

export async function requireUser(callbackUrl?: string): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    const target = callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login";
    redirect(target);
  }
  return user;
}

export async function requireAdmin(callbackUrl = "/admin"): Promise<SessionUser> {
  const user = await requireUser(callbackUrl);
  if (user.role !== "ADMIN") {
    redirect("/?error=access_denied");
  }
  return user;
}
