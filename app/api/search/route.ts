import type { NextRequest } from "next/server";
import { searchOptions } from "@/lib/formasi";
import { SEARCH_MIN_LENGTH, type SearchResult } from "@/lib/formasi-types";

export async function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").trim();
  if (q.length < SEARCH_MIN_LENGTH) {
    const empty: SearchResult = { instansi: [], pendidikan: [], jabatan: [] };
    return Response.json(empty);
  }
  return Response.json(await searchOptions(q));
}
