import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  request: Request,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;

    const restaurant = await prisma.restaurant.findUnique({
      where: { slug },
      include: {
        address: true,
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

    // Transform Decimal to Number for JSON serialization
    const sanitizedRestaurant = {
      ...restaurant,
      categories: restaurant.categories.map((category) => ({
        ...category,
        products: category.products.map((product) => ({
          ...product,
          price: Number(product.price),
        })),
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
