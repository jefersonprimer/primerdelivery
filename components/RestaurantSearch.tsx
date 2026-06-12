"use client";

import { Search as SearchIcon } from "lucide-react";

interface RestaurantSearchProps {
  value: string;
  onChange: (value: string) => void;
}

export function RestaurantSearch({ value, onChange }: RestaurantSearchProps) {
  return (
    <div className="relative w-full mb-8">
      <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
        <SearchIcon className="h-5 w-5 text-zinc-400" />
      </div>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Busque por itens no cardápio"
        className="block w-full rounded-2xl border border-zinc-200 bg-zinc-50 py-4 pl-12 pr-4 text-base focus:border-red-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900/50 dark:focus:border-red-500 transition-all shadow-sm"
      />
    </div>
  );
}
