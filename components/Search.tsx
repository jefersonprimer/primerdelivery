"use client";

import { Search as SearchIcon } from "lucide-react";

export function Search() {
  return (
    <div className="relative flex flex-1 max-w-md mx-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
        <SearchIcon className="h-4 w-4 text-zinc-400" />
      </div>
      <input
        type="text"
        placeholder="Busque por restaurantes ou mercados"
        className="block w-full rounded-full border border-zinc-200 bg-zinc-50 py-2 pl-10 pr-4 text-sm focus:border-red-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:focus:border-red-500"
      />
    </div>
  );
}
