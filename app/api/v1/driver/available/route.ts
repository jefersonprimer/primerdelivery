import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    const userRole = request.headers.get("x-user-role");

    if (!userId || userRole !== "DRIVER") {
      return NextResponse.json(
        { success: false, error: "Acesso restrito a entregadores" },
        { status: 403 }
      );
    }

    // Buscar pedidos que estão prontos ou sendo preparados e não têm entregador
    const orders = await prisma.order.findMany({
      where: {
        status: { in: ["CONFIRMED", "PREPARING"] },
        // No seu schema atual, a relação de Order com Driver não está explícita,
        // mas vamos assumir que pedidos 'CONFIRMED' ou 'PREPARING' estão disponíveis.
      },
      include: {
        restaurant: {
          include: { address: true }
        },
        user: {
          select: { name: true, addresses: { take: 1 } }
        }
      },
      orderBy: { createdAt: "desc" }
    });

    const sanitizedOrders = orders.map(order => ({
      id: order.id,
      restaurantName: order.restaurant.name,
      restaurantAddress: order.restaurant.address,
      customerName: order.user.name,
      customerAddress: order.user.addresses[0],
      total: Number(order.total),
      status: order.status
    }));

    return NextResponse.json({
      success: true,
      data: sanitizedOrders
    });
  } catch (error) {
    console.error("[DRIVER_AVAILABLE_GET]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao buscar pedidos disponíveis" },
      { status: 500 }
    );
  }
}
