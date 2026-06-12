import { RemoteImage } from "@/components/RemoteImage";
import { notFound } from "next/navigation";
import { Star, Clock, MapPin, Phone, Info } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { RestaurantProducts } from "@/components/RestaurantProducts";
import { isRestaurantOpen, getStatusColor, getStatusText } from "@/lib/utils";

const getRestaurantData = async (slug: string) => {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { slug },
      include: { 
        categories: { 
          include: { 
            products: {
              where: { active: true }
            } 
          } 
        } 
      }
    });

    if (!restaurant) return null;

    return {
      ...restaurant,
      deliveryFee: Number(restaurant.deliveryFee),
      freeDeliveryThreshold: restaurant.freeDeliveryThreshold ? Number(restaurant.freeDeliveryThreshold) : null,
      categories: restaurant.categories.map(category => ({
        ...category,
        products: category.products.map(product => ({
          ...product,
          price: Number(product.price)
        }))
      })),
      rating: 4.8, // Default rating for now
      deliveryTime: "30-45 min", // Default time for now
      banner: restaurant.banner || "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop",
      logo: restaurant.logo || "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1981&auto=format&fit=crop",
      isOpen: isRestaurantOpen(restaurant.openingHours, restaurant.isManualClosed),
    };
  } catch (error) {
    console.error("Error fetching restaurant data:", error);
    return null;
  }
};

export default async function RestaurantStorefront({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const restaurant = await getRestaurantData(slug);

  if (!restaurant) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      {/* Banner */}
      <div className="relative h-48 w-full md:h-64 lg:h-80 overflow-hidden">
        <RemoteImage
          src={restaurant.banner}
          alt={restaurant.name}
          fill
          className="object-cover"
        />
        <div className="absolute inset-0 bg-black/20" />
        
        {!restaurant.isOpen && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-[2px]">
            <div className="bg-white px-6 py-3 rounded-2xl shadow-2xl transform -rotate-2">
               <span className="text-xl font-bold text-red-600 uppercase tracking-widest">Fechado agora</span>
            </div>
          </div>
        )}
      </div>

      {/* Restaurant Header */}
      <div className="mx-auto max-w-7xl px-6">
        <div className="relative -mt-12 flex flex-col md:flex-row md:items-end gap-6 mb-8">
          {/* Logo */}
          <div className="relative h-24 w-24 md:h-32 md:w-32 overflow-hidden rounded-2xl border-4 border-white bg-white shadow-lg dark:border-zinc-900 dark:bg-zinc-800 shrink-0">
            <RemoteImage
              src={restaurant.logo}
              alt={`${restaurant.name} logo`}
              fill
              className="object-cover"
            />
          </div>

          {/* Info */}
          <div className="flex-1 pb-2">
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{restaurant.name}</h1>
              <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider text-white ${getStatusColor(restaurant.isOpen)}`}>
                <div className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                {getStatusText(restaurant.isOpen)}
              </div>
            </div>
            
            <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                <span className="font-semibold text-zinc-900 dark:text-zinc-50">{restaurant.rating}</span>
              </div>
              <span>•</span>
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>{restaurant.deliveryTime}</span>
              </div>
              {restaurant.taxId && (
                <>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <Info className="h-4 w-4" />
                    <span>CNPJ/CPF: {restaurant.taxId}</span>
                  </div>
                </>
              )}
              {restaurant.description && (
                <>
                  <span>•</span>
                  <p className="text-zinc-500 dark:text-zinc-400 italic">
                    {restaurant.description}
                  </p>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Categories and Products (Client Side Searchable) */}
        <RestaurantProducts restaurant={restaurant} isOpen={restaurant.isOpen} />
      </div>
    </div>
  );
}

