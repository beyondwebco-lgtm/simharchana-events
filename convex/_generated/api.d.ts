/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as admin from "../admin.js";
import type * as adminSetup from "../adminSetup.js";
import type * as auth from "../auth.js";
import type * as categories from "../categories.js";
import type * as events from "../events.js";
import type * as files from "../files.js";
import type * as http from "../http.js";
import type * as lib_authGuard from "../lib/authGuard.js";
import type * as lib_slugify from "../lib/slugify.js";
import type * as lib_storageCleanup from "../lib/storageCleanup.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  admin: typeof admin;
  adminSetup: typeof adminSetup;
  auth: typeof auth;
  categories: typeof categories;
  events: typeof events;
  files: typeof files;
  http: typeof http;
  "lib/authGuard": typeof lib_authGuard;
  "lib/slugify": typeof lib_slugify;
  "lib/storageCleanup": typeof lib_storageCleanup;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
