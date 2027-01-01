import { convexAuth } from "@convex-dev/auth/server";
import { Password } from "@convex-dev/auth/providers/Password";
import { getAdminEmail } from "./lib/authGuard";

/**
 * Convex Auth configuration using the Password provider.
 *
 * Security model:
 * - Only the single authorised admin email (ADMIN_EMAIL env var, defaulting to
 *   simharchanaevents@gmail.com) may sign in.
 * - Public browser sign-up is strictly disabled. The initial admin account must
 *   be created via the CLI-only internal action `adminSetup:createInitialAdmin`
 *   (requires authenticated Convex deployment access).
 * - No passwords are hard-coded or stored in plaintext.
 * - Password recovery via email is not enabled yet until an email delivery
 *   provider (such as Resend) is configured.
 */
export const { auth, signIn, signOut, store, isAuthenticated } = convexAuth({
  providers: [Password],
  callbacks: {
    async createOrUpdateUser(ctx, args) {
      const incomingEmail =
        typeof args.profile?.email === "string"
          ? args.profile.email.trim().toLowerCase()
          : "";

      if (!incomingEmail || incomingEmail !== getAdminEmail()) {
        throw new Error(
          "Sign-in is restricted to the authorised administrator account."
        );
      }

      if (args.existingUserId) {
        return args.existingUserId;
      }

      const existingUsers = await ctx.db.query("users").collect();
      const matched = existingUsers.find(
        (u) => u.email?.trim().toLowerCase() === incomingEmail
      );
      if (matched) {
        return matched._id;
      }

      // Block public self-registration through the browser login form.
      // Initial account creation must run via `convex/adminSetup.ts`.
      throw new Error(
        "Public registration is disabled. Create the initial admin account using the Convex CLI setup command."
      );
    },
  },
});
