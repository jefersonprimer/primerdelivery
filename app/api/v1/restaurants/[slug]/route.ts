import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const restaurant = await prisma.restaurant.findUnique({
      where: { slug },
      include: {
        address: true,
        coupons: {
          where: { active: true },
        },
        categories: {
          include: {
            products: {
              where: { active: true },
            },
          },
        },
      },
    });

    if (!restaurant) {
      return NextResponse.json(
        { success: false, error: "Restaurante não encontrado" },
        { status: 404 }
      );
    }

    // Transform Decimal to Number and calculate discounts
    const sanitizedRestaurant = {
      ...restaurant,
      categories: restaurant.categories.map((category) => ({
        ...category,
        products: category.products.map((product) => {
          const price = Number(product.price);
          
          // Find applicable coupons
          const applicableCoupons = restaurant.coupons.filter(coupon => 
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
        }),
      })),
    };

    return NextResponse.json({
      success: true,
      data: sanitizedRestaurant,
    });
  } catch (error) {
    console.error("[RESTAURANT_SLUG_GET]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao buscar detalhes do restaurante" },
      { status: 500 }
    );
  }
}
