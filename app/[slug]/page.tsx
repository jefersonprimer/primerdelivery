import { RemoteImage } from "@/components/RemoteImage";
import { notFound } from "next/navigation";
import { Star, Clock, MapPin, Phone, Info } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { ProductItem } from "@/components/ProductItem";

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
      rating: 4.8, // Default rating for now
      deliveryTime: "30-45 min", // Default time for now
      banner: restaurant.banner || "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=2070&auto=format&fit=crop",
      logo: restaurant.logo || "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1981&auto=format&fit=crop",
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
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">{restaurant.name}</h1>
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
              <span>•</span>
              <div className="flex items-center gap-1">
                <Info className="h-4 w-4" />
                <span>Mais informações</span>
              </div>
            </div>
          </div>
        </div>

        {/* Categories and Products */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 pb-24">
          {/* Categories Sidebar (Sticky) */}
          <aside className="hidden lg:block">
            <nav className="sticky top-24 space-y-2">
              <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-500 mb-4">Categorias</h3>
              {restaurant.categories.map((category: any) => (
                <a
                  key={category.name}
                  href={`#${category.name.toLowerCase().replace(/\s+/g, '-')}`}
                  className="block px-4 py-2 rounded-lg text-sm font-medium text-zinc-600 hover:bg-zinc-50 hover:text-red-600 dark:text-zinc-400 dark:hover:bg-zinc-900 transition-colors"
                >
                  {category.name}
                </a>
              ))}
            </nav>
          </aside>

          {/* Products List */}
          <div className="lg:col-span-3 space-y-12">
            {restaurant.categories.map((category: any) => (
              <section key={category.name} id={category.name.toLowerCase().replace(/\s+/g, '-')}>
                <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-6">{category.name}</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {category.products.map((product: any) => (
                    <ProductItem 
                      key={product.id} 
                      product={product} 
                      restaurantId={restaurant.id} 
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
