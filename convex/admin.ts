import { query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { getAdminEmail } from "./lib/authGuard";

/**
 * Returns authentication status for the /admin portal without exposing
 * sensitive data to unauthenticated visitors.
 */
export const getSessionStatus = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return {
        isAuthenticated: false,
        isAdmin: false,
        email: null as string | null,
        authorizedEmailHint: getAdminEmail(),
      };
    }

    const user = await ctx.db.get(userId);
    const email = user?.email?.trim().toLowerCase() ?? null;
    const isAdmin = Boolean(email && email === getAdminEmail());

    return {
      isAuthenticated: true,
      isAdmin,
      email,
      authorizedEmailHint: getAdminEmail(),
    };
  },
});
