"use client";

import { useState, useMemo } from "react";
import { ProductCard } from "./ProductCard";
import { RestaurantSearch } from "./RestaurantSearch";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: any;
  image: string | null;
  active: boolean;
  originalPrice?: number;
  discountPercentage?: number;
}

interface Category {
  id: string;
  name: string;
  products: Product[];
}

interface Restaurant {
  id: string;
  name: string;
  categories: Category[];
}

export function RestaurantProducts({ restaurant, isOpen }: { restaurant: Restaurant, isOpen: boolean }) {
  const [search, setSearch] = useState("");

  const filteredCategories = useMemo(() => {
    if (!search.trim()) return restaurant.categories;

    const searchTerm = search.toLowerCase();
    
    return restaurant.categories.map((category) => ({
      ...category,
      products: category.products.filter((product) => 
        product.name.toLowerCase().includes(searchTerm) ||
        (product.description && product.description.toLowerCase().includes(searchTerm))
      )
    })).filter((category) => category.products.length > 0);
  }, [restaurant.categories, search]);

  return (
    <div className="flex flex-col gap-8 pb-24">
      {/* Categories Horizontal Header (Sticky) */}
      <div className="sticky top-0 z-30 -mx-6 px-6 bg-white/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800 shadow-sm">
        <div className="mx-auto max-w-7xl">
          <nav className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2">
            {filteredCategories.length > 0 ? (
              filteredCategories.map((category) => (
                <a
                  key={category.id}
                  href={`#${category.name.toLowerCase().replace(/\s+/g, '-')}`}
                  className="whitespace-nowrap px-4 py-2 text-sm font-bold text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-500 transition-all rounded-full hover:bg-zinc-50 dark:hover:bg-zinc-900 border border-transparent hover:border-zinc-100 dark:hover:border-zinc-800 active:scale-95"
                >
                  {category.name}
                </a>
              ))
            ) : (
              <p className="text-sm text-zinc-400 py-2">Nenhuma categoria encontrada</p>
            )}
          </nav>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl">
        <RestaurantSearch value={search} onChange={setSearch} />

        <div className="space-y-12">
          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => (
              <section 
                key={category.id} 
                id={category.name.toLowerCase().replace(/\s+/g, '-')}
                className="scroll-mt-24"
              >
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 flex items-center gap-2">
                  <span className="w-1 h-6 bg-red-600 rounded-full" />
                  {category.name}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {category.products.map((product) => (
                    <div key={product.id} className="flex justify-center sm:justify-start">
                      <ProductCard 
                        product={product} 
                        restaurantId={restaurant.id}
                        disabled={!isOpen} 
                      />
                    </div>
                  ))}
                </div>
              </section>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <p className="text-lg font-medium text-zinc-900 dark:text-zinc-50">
                Nenhum produto encontrado
              </p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Tente buscar por termos diferentes ou verifique a ortografia.
              </p>
              <button 
                onClick={() => setSearch("")}
                className="mt-6 text-sm font-semibold text-red-600 hover:text-red-700"
              >
                Limpar busca
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
