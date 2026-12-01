export const SEARCH_TYPES = ["instansi", "pendidikan", "jabatan"] as const;
export type SearchType = (typeof SEARCH_TYPES)[number];
export const SEARCH_MIN_LENGTH = 5;

export function isSearchType(value: unknown): value is SearchType {
  return SEARCH_TYPES.includes(value as SearchType);
}

export type Stats = { kebutuhan: number; formasi: number; instansi: number };

export type FilterOptions = {
  pendidikan: string[];
  instansi: string[];
  jabatan: string[];
  jenis: string[];
};

export type SearchResult = Record<SearchType, string[]>;

export type Formasi = {
  id: number;
  instansi: string;
  jenis: string;
  jabatan: string;
  grup: string;
  pendidikan: string;
  lokasi: string;
  jumlah: number;
  usia_min: number;
  usia_max: number;
  gaji_min: number;
  gaji_max: number;
  str: boolean;
  jobdesc: string;
  syarat: string[];
};

export type FormasiFilters = {
  pendidikan?: string;
  instansi?: string;
  jabatan?: string;
  jenis?: string;
  searchType?: SearchType;
  searchValue?: string;
  page: number;
  pageSize: number;
};

export type FormasiPage = {
  rows: Formasi[];
  total: number;
  kebutuhan: number;
  page: number;
  pageSize: number;
};
