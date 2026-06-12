"use client";

import { useCart } from "@/components/CartContext";
import { RemoteImage } from "./RemoteImage";
import { Plus, ShoppingCart } from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: any;
  image: string | null;
  originalPrice?: number;
  discountPercentage?: number;
}

interface ProductCardProps {
  product: Product;
  restaurantId: string;
  disabled?: boolean;
}

export function ProductCard({
  product,
  restaurantId,
  disabled,
}: ProductCardProps) {
  const { addItem } = useCart();

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (disabled) return;
    addItem(product, restaurantId);
  };

  return (
    <div
      className={`group relative flex flex-col w-[200px] sm:w-[240px] shrink-0 border border-zinc-200 bg-white transition-all dark:border-zinc-800 dark:bg-zinc-900/50 ${
        disabled
          ? "opacity-60 grayscale cursor-not-allowed"
          : "hover:border-red-200 hover:shadow-xl dark:hover:border-red-900/50 cursor-pointer"
      }`}
    >
      {/* Image Container */}
      <div className="relative h-32 sm:h-40 w-full overflow-hidden">
        <RemoteImage
          src={
            product.image ||
            "https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?q=80&w=2070&auto=format&fit=crop"
          }
          alt={product.name}
          fill
          className="object-cover group-hover:scale-110 transition-transform duration-500"
        />
        {product.discountPercentage && (
          <div className="absolute top-2 right-2 bg-red-600 text-white text-xs font-bold px-2 py-1 rounded-lg shadow-lg">
            -{product.discountPercentage}%
          </div>
        )}

        {/* Add to Cart Overlay (Only visible on hover in desktop) */}
        {!disabled && (
          <button
            onClick={handleAdd}
            className="absolute bottom-2 right-2 p-2.5 rounded-xl bg-red-600 text-white shadow-lg opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hidden sm:flex items-center justify-center"
          >
            <Plus className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-4 gap-2">
        <h4 className="font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-red-600 transition-colors line-clamp-2 h-10 leading-tight">
          {product.name}
        </h4>

        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 h-8 leading-relaxed">
          {product.description}
        </p>

        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <div className="flex flex-col">
            <span className="text-base font-bold text-zinc-900 dark:text-zinc-50">
              R${" "}
              {Number(product.price).toLocaleString("pt-BR", {
                minimumFractionDigits: 2,
              })}
            </span>
            {product.originalPrice && (
              <span className="text-[10px] text-zinc-400 line-through">
                R${" "}
                {Number(product.originalPrice).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}
              </span>
            )}
          </div>

          {/* Mobile Add Button */}
          <button
            onClick={handleAdd}
            disabled={disabled}
            className="sm:hidden p-2 rounded-lg bg-red-50 text-red-600 active:bg-red-600 active:text-white transition-colors"
          >
            {disabled ? (
              <span className="text-[8px] font-bold">N/A</span>
            ) : (
              <Plus className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
