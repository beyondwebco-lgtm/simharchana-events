/* eslint-disable */
/**
 * Initial Convex DataModel types stub.
 * Automatically replaced when you run `npx convex dev` or `npx convex codegen`.
 */
import type { GenericId } from "convex/values";

export type Id<TableName extends string> = GenericId<TableName>;

export type Doc<TableName extends string> = TableName extends "categories"
  ? {
      _id: Id<"categories">;
      _creationTime: number;
      name: string;
      slug: string;
      description?: string;
      coverStorageId?: Id<"_storage">;
      coverAlt?: string;
      displayOrder: number;
      visibility: "visible" | "hidden";
      createdAt: number;
      updatedAt: number;
    }
  : TableName extends "events"
  ? {
      _id: Id<"events">;
      _creationTime: number;
      title: string;
      slug: string;
      categoryId: Id<"categories">;
      date?: string;
      location?: string;
      description?: string;
      coverStorageId?: Id<"_storage">;
      coverAlt?: string;
      photos: Array<{
        id: string;
        storageId: Id<"_storage">;
        alt: string;
        isIllustrative?: boolean;
        mimeType: string;
        width?: number;
        height?: number;
        sizeBytes?: number;
      }>;
      status: "draft" | "published";
      featured: boolean;
      isIllustrative?: boolean;
      createdAt: number;
      updatedAt: number;
    }
  : Record<string, any>;
