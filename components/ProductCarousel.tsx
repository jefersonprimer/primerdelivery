"use client";

import { ProductCard } from "./ProductCard";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useRef } from "react";

interface Product {
  id: string;
  name: string;
  description: string | null;
  price: any;
  image: string | null;
  originalPrice?: number;
  discountPercentage?: number;
}

interface ProductCarouselProps {
  title: string;
  products: Product[];
  restaurantId: string;
  isOpen: boolean;
}

export function ProductCarousel({ title, products, restaurantId, isOpen }: ProductCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === "left" ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  if (products.length === 0) return null;

  return (
    <div className="w-full space-y-4 py-8">
      <div className="flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl text-red-600">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">{title}</h2>
        </div>
        
        <div className="flex items-center gap-2">
          <button 
            onClick={() => scroll("left")}
            className="p-2 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 transition-colors shadow-sm"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button 
            onClick={() => scroll("right")}
            className="p-2 rounded-full border border-zinc-200 bg-white hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 transition-colors shadow-sm"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex gap-6 overflow-x-auto no-scrollbar px-6 pb-4 scroll-smooth"
      >
        {products.map((product) => (
          <ProductCard 
            key={product.id} 
            product={product} 
            restaurantId={restaurantId}
            disabled={!isOpen}
          />
        ))}
        {/* Spacer for the end of scroll */}
        <div className="w-6 shrink-0" />
      </div>
    </div>
  );
}
