import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

interface PaginationControlsProps {
  basePath: string;
  page: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
}

function buildPageHref(
  basePath: string,
  searchParams: Record<string, string | undefined>,
  targetPage: number,
): string {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(searchParams)) {
    if (k === "page" || !v) continue;
    params.set(k, v);
  }
  if (targetPage > 1) {
    params.set("page", String(targetPage));
  }
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function PaginationControls({
  basePath,
  page,
  totalPages,
  searchParams,
}: PaginationControlsProps) {
  if (totalPages <= 1) return null;

  const hasPrev = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-3 pt-4"
    >
      {hasPrev ? (
        <Link href={buildPageHref(basePath, searchParams, page - 1)}>
          <Button variant="outline" size="sm">
            <ChevronLeft className="size-4" />
            <span>ရှေ့စာမျက်နှာ</span>
          </Button>
        </Link>
      ) : (
        <Button variant="outline" size="sm" disabled>
          <ChevronLeft className="size-4" />
          <span>ရှေ့စာမျက်နှာ</span>
        </Button>
      )}

      <span className="text-xs font-medium text-muted-foreground">
        စာမျက်နှာ {page} / {totalPages}
      </span>

      {hasNext ? (
        <Link href={buildPageHref(basePath, searchParams, page + 1)}>
          <Button variant="outline" size="sm">
            <span>နောက်စာမျက်နှာ</span>
            <ChevronRight className="size-4" />
          </Button>
        </Link>
      ) : (
        <Button variant="outline" size="sm" disabled>
          <span>နောက်စာမျက်နှာ</span>
          <ChevronRight className="size-4" />
        </Button>
      )}
    </nav>
  );
}
