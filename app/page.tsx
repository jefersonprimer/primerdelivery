import { RemoteImage } from "@/components/RemoteImage";
import Link from "next/link";
import { Star, Clock, ChevronRight } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { isRestaurantOpen } from "@/lib/utils";

async function getHomeData() {
  try {
    const stores = await prisma.restaurant.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
    });

    const storesWithStatus = stores.map(store => ({
      ...store,
      isOpen: isRestaurantOpen(store.openingHours, store.isManualClosed)
    }));

    const products = await prisma.product.findMany({
      take: 8,
      include: {
        restaurant: {
          include: {
            coupons: {
              where: { active: true }
            }
          }
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const productsWithDiscounts = products.map((product) => {
      const price = Number(product.price);
      
      // Find applicable coupons
      const applicableCoupons = product.restaurant.coupons.filter(coupon => 
        coupon.active && (
          coupon.productId === product.id ||
          (coupon.categoryId === product.categoryId && !coupon.productId) ||
          (!coupon.categoryId && !coupon.productId)
        )
      );

      let discountedPrice = price;
      let discountPercentage = 0;

      if (applicableCoupons.length > 0) {
        const bestCoupon = applicableCoupons.reduce((prev, curr) => 
          prev.percentage > curr.percentage ? prev : curr
        );
        discountPercentage = bestCoupon.percentage;
        discountedPrice = price * (1 - discountPercentage / 100);
      }

      return {
        ...product,
        price: discountedPrice,
        originalPrice: discountPercentage > 0 ? price : undefined,
        discountPercentage: discountPercentage > 0 ? discountPercentage : undefined,
      };
    });

    return { stores: storesWithStatus, products: productsWithDiscounts };
  } catch (error) {
    console.error("Error fetching home data:", error);
    return { stores: [], products: [] };
  }
}

export default async function Home() {
  const { stores, products } = await getHomeData();

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      {/* Hero Section */}
      <section className="relative h-[400px] md:h-[500px] w-full flex items-center justify-center overflow-hidden bg-zinc-900">
        <div className="absolute inset-0 opacity-40">
           <img 
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=2070&auto=format&fit=crop" 
            alt="Hero background" 
            className="w-full h-full object-cover"
           />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
        
        <div className="relative z-10 max-w-4xl mx-auto text-center px-6">
          <h1 className="text-4xl md:text-6xl font-black text-white mb-6 tracking-tight">
            Tudo o que você precisa, <br />
            <span className="text-red-600">em um só lugar.</span>
          </h1>
          <p className="text-lg md:text-xl text-zinc-200 mb-10 max-w-2xl mx-auto">
            Os melhores restaurantes, mercados e farmácias da sua região com entrega rápida e segura.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
             <Link 
              href="/restaurantes"
              className="w-full sm:w-auto bg-red-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-red-700 transition-all hover:scale-105 shadow-xl shadow-red-900/20"
             >
               Pedir agora
             </Link>
             <Link 
              href="/register-restaurant"
              className="w-full sm:w-auto bg-white/10 backdrop-blur-md text-white border border-white/20 px-8 py-4 rounded-2xl font-bold text-lg hover:bg-white/20 transition-all"
             >
               Cadastrar minha loja
             </Link>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-6 py-12 space-y-16">
        {/* Stores Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Lojas e Mercados
            </h2>
            <Link
              href="/restaurantes"
              className="text-red-600 hover:text-red-700 font-semibold flex items-center gap-1 text-sm"
            >
              Ver todos <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {stores.length > 0 ? (
              stores.map((store) => (
                <Link
                  key={store.id}
                  href={`/${store.slug}`}
                  className="group flex flex-col items-center text-center space-y-3"
                >
                  <div className="relative h-24 w-24 md:h-32 md:w-32 rounded-2xl overflow-hidden border-2 border-zinc-100 group-hover:border-red-500 group-hover:shadow-lg transition-all dark:border-zinc-800">
                    <RemoteImage
                      src={
                        store.logo ||
                        "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?q=80&w=1981&auto=format&fit=crop"
                      }
                      alt={store.name}
                      fill
                      className={`object-cover group-hover:scale-110 transition-transform duration-300 ${!store.isOpen ? "grayscale opacity-80" : ""}`}
                    />
                    {!store.isOpen && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40">
                         <span className="text-[10px] font-bold text-white uppercase tracking-tighter bg-red-600 px-1.5 py-0.5 rounded shadow-lg">Fechado</span>
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-50 group-hover:text-red-600 transition-colors">
                      {store.name}
                    </h3>
                    <div className="flex items-center justify-center gap-1 text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                      <div className={`h-1.5 w-1.5 rounded-full ${(store as any).isOpen ? "bg-green-500" : "bg-red-500"}`} />
                      <span className={(store as any).isOpen ? "text-green-600 dark:text-green-500" : "text-red-600 dark:text-red-500"}>
                        {(store as any).isOpen ? "Aberto" : "Fechado"}
                      </span>
                      <span>•</span>
                      <span>Restaurante</span>
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <p className="col-span-full text-center text-zinc-500">
                Nenhuma loja cadastrada ainda.
              </p>
            )}
          </div>
        </section>

        {/* Featured Products Section */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Destaques para você
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.length > 0 ? (
              products.map((product) => (
                <div
                  key={product.id}
                  className="group bg-white rounded-2xl border border-zinc-200 overflow-hidden hover:shadow-xl transition-all dark:bg-zinc-900 dark:border-zinc-800"
                >
                  <div className="relative h-48 w-full overflow-hidden">
                    <RemoteImage
                      src={
                        product.image ||
                        "https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?q=80&w=2070&auto=format&fit=crop"
                      }
                      alt={product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute top-3 right-3 flex flex-col items-end gap-2">
                      {product.discountPercentage && (
                        <div className="bg-red-600 text-white px-2 py-1 rounded-lg text-xs font-bold shadow-sm animate-pulse">
                          -{product.discountPercentage}%
                        </div>
                      )}
                      <div className="bg-white/90 dark:bg-zinc-800/90 backdrop-blur px-2 py-1 rounded-lg text-xs font-bold text-zinc-900 dark:text-zinc-50 shadow-sm">
                        R${" "}
                        {Number(product.price).toLocaleString("pt-BR", {
                          minimumFractionDigits: 2,
                        })}
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-zinc-900 dark:text-zinc-50 line-clamp-1">
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        {product.restaurant.name}
                      </p>
                      {product.originalPrice && (
                        <p className="text-xs text-zinc-400 line-through">
                          R$ {product.originalPrice.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </p>
                      )}
                    </div>
                    <button className="mt-4 w-full bg-zinc-100 hover:bg-red-600 hover:text-white text-zinc-900 font-bold py-2 rounded-xl transition-colors dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-red-600">
                      Adicionar
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="col-span-full text-center text-zinc-500">
                Nenhum produto em destaque.
              </p>
            )}
          </div>
        </section>

        {/* Categories / Quick Actions */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {["Restaurantes", "Mercados", "Bebidas", "Farmácias"].map((cat) => (
            <button
              key={cat}
              className="p-6 rounded-2xl border border-zinc-200 bg-zinc-50 hover:bg-white hover:border-red-200 hover:shadow-md transition-all text-center dark:bg-zinc-900 dark:border-zinc-800 dark:hover:bg-zinc-800"
            >
              <span className="font-bold text-zinc-900 dark:text-zinc-50">
                {cat}
              </span>
            </button>
          ))}
        </section>
      </main>
    </div>
  );
}
