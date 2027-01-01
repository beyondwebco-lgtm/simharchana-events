import { v } from "convex/values";
import { createAccount } from "@convex-dev/auth/server";
import { internalAction, internalQuery } from "./_generated/server";
import { internal } from "./_generated/api";
import { getAdminEmail } from "./lib/authGuard";

/**
 * Internal query checking whether the authorised admin account already exists.
 */
export const checkAdminExists = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const users = await ctx.db.query("users").collect();
    return users.some(
      (u) => u.email?.trim().toLowerCase() === args.email.trim().toLowerCase()
    );
  },
});

/**
 * ONE-TIME CLI-ONLY BOOTSTRAP ACTION.
 * Because this is an `internalAction`, browsers and public callers CANNOT invoke it.
 * It requires authenticated Convex CLI or Convex Dashboard access.
 *
 * Usage:
 *   npx convex run adminSetup:createInitialAdmin '{"password":"<strong-password>"}'
 *
 * Automatically refuses to run once an account exists for ADMIN_EMAIL.
 */
export const createInitialAdmin = internalAction({
  args: {
    password: v.string(),
  },
  handler: async (ctx, args) => {
    const email = getAdminEmail();

    if (args.password.length < 10) {
      throw new Error("Password must be at least 10 characters long.");
    }

    const exists = (await ctx.runQuery(internal.adminSetup.checkAdminExists, {
      email,
    })) as boolean;

    if (exists) {
      throw new Error(
        `Admin account for ${email} already exists. One-time setup is disabled.`
      );
    }

    await createAccount(ctx, {
      provider: "password",
      account: {
        id: email,
        secret: args.password,
      },
      profile: {
        email,
        name: "Simharchana Events Admin",
      },
    });

    return {
      ok: true,
      email,
      message:
        "Authorised admin account created. One-time setup is now disabled.",
    };
  },
});
