import { v } from "convex/values";
import { createAccount } from "@convex-dev/auth/server";
import {
  internalAction,
  internalMutation,
  internalQuery,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { getAdminEmail } from "./lib/authGuard";

/**
 * Internal query checking whether an auth credential already exists for the
 * authorised admin email.
 */
export const checkAdminAccountExists = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const accounts = await ctx.db.query("authAccounts").collect();
    return accounts.some(
      (a) =>
        a.provider === "password" &&
        a.providerAccountId.trim().toLowerCase() ===
          args.email.trim().toLowerCase()
    );
  },
});

/**
 * Ensures the single authorised admin user record exists before createAccount
 * attaches the hashed password credential. Because this is an internalMutation,
 * browsers and public callers cannot invoke it.
 */
export const ensureAdminUser = internalMutation({
  args: { email: v.string() },
  handler: async (ctx, args) => {
    const normalized = args.email.trim().toLowerCase();
    const users = await ctx.db.query("users").collect();
    const existing = users.find(
      (u) => u.email?.trim().toLowerCase() === normalized
    );
    if (existing) {
      return existing._id;
    }
    return await ctx.db.insert("users", {
      email: normalized,
      name: "Simharchana Events Admin",
    });
  },
});

/**
 * ONE-TIME CLI-ONLY BOOTSTRAP ACTION.
 * Because this is an `internalAction`, browsers and public callers CANNOT invoke it.
 * It requires authenticated Convex CLI or Convex Dashboard access.
 *
 * Usage:
 *   node scripts/setup-admin.mjs
 *
 * Automatically refuses to run once a password account exists for ADMIN_EMAIL.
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

    const exists = (await ctx.runQuery(
      internal.adminSetup.checkAdminAccountExists,
      { email }
    )) as boolean;

    if (exists) {
      throw new Error(
        `Admin account for ${email} already exists. One-time setup is disabled.`
      );
    }

    // Create the user doc internally first so createOrUpdateUser in auth.ts
    // matches it while keeping public browser self-registration blocked.
    await ctx.runMutation(internal.adminSetup.ensureAdminUser, { email });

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
