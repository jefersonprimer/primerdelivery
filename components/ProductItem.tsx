"use client";

import { useCart } from "@/components/CartContext";
import { RemoteImage } from "./RemoteImage";
import { Plus } from "lucide-react";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: any;
  image: string | null;
  originalPrice?: number;
  discountPercentage?: number;
}

interface ProductItemProps {
  product: Product;
  restaurantId: string;
  disabled?: boolean;
}

export function ProductItem({ product, restaurantId, disabled }: ProductItemProps) {
  const { addItem } = useCart();

  const handleAdd = () => {
    if (disabled) return;
    addItem(product, restaurantId);
  };

  return (
    <div 
      onClick={handleAdd}
      className={`group flex gap-4 p-4 rounded-xl border border-zinc-200 bg-white transition-all dark:border-zinc-800 dark:bg-zinc-900/50 ${
        disabled 
          ? "opacity-60 grayscale cursor-not-allowed" 
          : "hover:border-red-200 hover:shadow-md dark:hover:border-red-900/50 cursor-pointer"
      }`}
    >
      <div className="flex-1 space-y-1">
        <div className="flex items-start justify-between">
          <h4 className="font-semibold text-zinc-900 dark:text-zinc-50 group-hover:text-red-600 transition-colors">
            {product.name}
          </h4>
          {product.discountPercentage && (
            <span className="bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              -{product.discountPercentage}%
            </span>
          )}
        </div>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2">
          {product.description}
        </p>
        <div className="flex items-center justify-between pt-2">
          <div className="flex flex-col">
            <p className="font-medium text-zinc-900 dark:text-zinc-50">
              R$ {Number(product.price).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
            </p>
            {product.originalPrice && (
              <p className="text-xs text-zinc-400 line-through">
                R$ {Number(product.originalPrice).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </p>
            )}
          </div>
          <div className="bg-red-50 text-red-600 p-1 rounded-lg group-hover:bg-red-600 group-hover:text-white transition-colors">
            {disabled ? (
              <span className="text-[10px] font-bold px-1">INDISPONÍVEL</span>
            ) : (
              <Plus className="h-5 w-5" />
            )}
          </div>
        </div>
      </div>
      <div className="relative h-24 w-24 overflow-hidden rounded-lg shrink-0">
        <RemoteImage
          src={product.image || "https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?q=80&w=2070&auto=format&fit=crop"}
          alt={product.name}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
    </div>
  );
}
