import { getAuthUserId } from "@convex-dev/auth/server";
import type { MutationCtx, QueryCtx } from "../_generated/server";

export const DEFAULT_ADMIN_EMAIL = "simharchanaevents@gmail.com";

export function getAdminEmail(): string {
  const configured = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  return configured && configured.length > 0 ? configured : DEFAULT_ADMIN_EMAIL;
}

/**
 * Verifies that the caller is authenticated AND matches the single authorised
 * admin email address. Every admin query and mutation must call this helper.
 */
export async function requireAdmin(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Authentication required.");
  }

  const user = await ctx.db.get(userId);
  const email = user?.email?.trim().toLowerCase();

  if (!email || email !== getAdminEmail()) {
    throw new Error("Not authorized.");
  }

  return { userId, user, email };
}
