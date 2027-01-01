/* eslint-disable */
/**
 * Initial Convex server helper types stub.
 * Automatically replaced when you run `npx convex dev` or `npx convex codegen`.
 */
import type {
  ActionBuilder,
  GenericMutationCtx,
  GenericQueryCtx,
  HttpActionBuilder,
  MutationBuilder,
  QueryBuilder,
} from "convex/server";

export type QueryCtx = GenericQueryCtx<any>;
export type MutationCtx = GenericMutationCtx<any>;

export const query: QueryBuilder<any, "public">;
export const internalQuery: QueryBuilder<any, "internal">;
export const mutation: MutationBuilder<any, "public">;
export const internalMutation: MutationBuilder<any, "internal">;
export const action: ActionBuilder<any, "public">;
export const internalAction: ActionBuilder<any, "internal">;
export const httpAction: HttpActionBuilder;
