"use client";

import { useState, useMemo } from "react";
import { ProductItem } from "./ProductItem";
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
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 pb-24">
      {/* Categories Sidebar (Sticky) */}
      <aside className="hidden lg:block">
        <nav className="sticky top-24 space-y-2">
          <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 mb-4">Categorias</h3>
          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => (
              <a
                key={category.id}
                href={`#${category.name.toLowerCase().replace(/\s+/g, '-')}`}
                className="block px-4 py-2 rounded-lg text-sm font-medium text-zinc-600 hover:bg-zinc-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-zinc-900 transition-colors"
              >
                {category.name}
              </a>
            ))
          ) : (
            <p className="text-sm text-zinc-400 px-4">Nenhuma categoria</p>
          )}
        </nav>
      </aside>

      {/* Products List */}
      <div className="lg:col-span-3">
        <RestaurantSearch value={search} onChange={setSearch} />

        <div className="space-y-12">
          {filteredCategories.length > 0 ? (
            filteredCategories.map((category) => (
              <section key={category.id} id={category.name.toLowerCase().replace(/\s+/g, '-')}>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6">{category.name}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {category.products.map((product) => (
                    <ProductItem 
                      key={product.id} 
                      product={product} 
                      restaurantId={restaurant.id}
                      disabled={!isOpen} 
                    />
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
