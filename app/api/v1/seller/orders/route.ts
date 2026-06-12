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

    // Buscar o restaurante do usuário
    const restaurant = await prisma.restaurant.findFirst({
      where: { ownerId: userId },
    });

    if (!restaurant) {
      return NextResponse.json(
        { success: false, error: "Restaurante não encontrado" },
        { status: 404 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { restaurantId: restaurant.id },
      include: {
        user: {
          select: { name: true, phone: true, email: true }
        },
        items: {
          include: {
            product: { select: { name: true, image: true } }
          }
        },
        payment: true
      },
      orderBy: { createdAt: "desc" }
    });

    // Sanitizar decimais
    const sanitizedOrders = orders.map(order => ({
      ...order,
      total: Number(order.total),
      items: order.items.map(item => ({
        ...item,
        price: Number(item.price)
      }))
    }));

    return NextResponse.json({
      success: true,
      data: sanitizedOrders
    });
  } catch (error) {
    console.error("[SELLER_ORDERS_GET]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao buscar pedidos do restaurante" },
      { status: 500 }
    );
  }
}
