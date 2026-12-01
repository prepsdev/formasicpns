import type { NextRequest } from "next/server";
import { listFormasi } from "@/lib/formasi";
import { isSearchType } from "@/lib/formasi-types";

const DEFAULT_PAGE_SIZE = 24;
const MAX_PAGE_SIZE = 100;

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const searchType = sp.get("searchType");
  const page = Math.max(1, Math.floor(Number(sp.get("page"))) || 1);
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(1, Math.floor(Number(sp.get("pageSize"))) || DEFAULT_PAGE_SIZE),
  );

  const data = await listFormasi({
    pendidikan: sp.get("pendidikan") || undefined,
    instansi: sp.get("instansi") || undefined,
    jabatan: sp.get("jabatan") || undefined,
    jenis: sp.get("jenis") || undefined,
    searchType: isSearchType(searchType) ? searchType : undefined,
    searchValue: sp.get("searchValue") || undefined,
    page,
    pageSize,
  });
  return Response.json(data);
}
