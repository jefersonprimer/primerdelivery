import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const userRole = request.headers.get("x-user-role");

    if (!userId || userRole !== "SELLER") {
      return NextResponse.json(
        { success: false, error: "Acesso restrito a lojistas" },
        { status: 403 }
      );
    }

    const restaurant = await prisma.restaurant.findFirst({
      where: { ownerId: userId },
    });

    if (!restaurant) {
      return NextResponse.json(
        { success: false, error: "Restaurante não encontrado" },
        { status: 404 }
      );
    }

    const products = await prisma.product.findMany({
      where: { restaurantId: restaurant.id },
      include: { category: true },
      orderBy: { name: "asc" },
    });

    const sanitizedProducts = products.map((p) => ({
      ...p,
      price: Number(p.price),
    }));

    return NextResponse.json({
      success: true,
      data: sanitizedProducts,
    });
  } catch (error) {
    console.error("[SELLER_PRODUCTS_GET]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao buscar produtos" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const userRole = request.headers.get("x-user-role");

    if (!userId || userRole !== "SELLER") {
      return NextResponse.json(
        { success: false, error: "Acesso restrito a lojistas" },
        { status: 403 }
      );
    }

    const restaurant = await prisma.restaurant.findFirst({
      where: { ownerId: userId },
    });

    if (!restaurant) {
      return NextResponse.json(
        { success: false, error: "Restaurante não encontrado" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { name, description, price, image, categoryName } = body;

    if (!name || !price || !categoryName) {
      return NextResponse.json(
        { success: false, error: "Nome, preço e categoria são obrigatórios" },
        { status: 400 }
      );
    }

    // Buscar ou criar categoria
    let category = await prisma.category.findFirst({
      where: { 
        name: categoryName,
        restaurantId: restaurant.id
      },
    });

    if (!category) {
      category = await prisma.category.create({
        data: {
          name: categoryName,
          restaurantId: restaurant.id,
        },
      });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description,
        price,
        image,
        restaurantId: restaurant.id,
        categoryId: category.id,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...product,
        price: Number(product.price)
      },
    }, { status: 201 });

  } catch (error) {
    console.error("[SELLER_PRODUCTS_POST]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao criar produto" },
      { status: 500 }
    );
  }
}
