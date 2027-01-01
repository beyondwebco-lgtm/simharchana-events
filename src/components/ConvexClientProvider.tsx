"use client";

import { useMemo, type ReactNode } from "react";
import { ConvexReactClient } from "convex/react";
import { ConvexAuthProvider } from "@convex-dev/auth/react";

const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;

export function isConvexConfigured(): boolean {
  return Boolean(convexUrl && convexUrl.trim().startsWith("https://"));
}

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const client = useMemo(() => {
    if (!convexUrl || !convexUrl.trim()) return null;
    return new ConvexReactClient(convexUrl.trim());
  }, []);

  if (!client) {
    return <>{children}</>;
  }

  return <ConvexAuthProvider client={client}>{children}</ConvexAuthProvider>;
}
