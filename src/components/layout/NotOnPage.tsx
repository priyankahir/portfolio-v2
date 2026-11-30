"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Shows its content on every page except `path`. */
export function NotOnPage({ path, children }: { path: string; children: ReactNode }) {
  return usePathname() === path ? null : children;
}
