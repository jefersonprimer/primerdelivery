import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get("x-user-id");
    const userRole = request.headers.get("x-user-role");
    const { id: orderId } = await params;

    if (!userId || userRole !== "SELLER") {
      return NextResponse.json(
        { success: false, error: "Acesso restrito a lojistas" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { status } = body;

    const validStatuses = [
      "PENDING",
      "CONFIRMED",
      "PREPARING",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "CANCELED"
    ];

    if (!status || !validStatuses.includes(status)) {
      return NextResponse.json(
        { success: false, error: "Status inválido" },
        { status: 400 }
      );
    }

    // Verificar se o pedido pertence a um restaurante do usuário
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        restaurant: true
      }
    });

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Pedido não encontrado" },
        { status: 404 }
      );
    }

    if (order.restaurant.ownerId !== userId) {
      return NextResponse.json(
        { success: false, error: "Você não tem permissão para alterar este pedido" },
        { status: 403 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: { status },
      include: {
        payment: true
      }
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updatedOrder.id,
        status: updatedOrder.status,
        updatedAt: updatedOrder.createdAt // ou adicione um updatedAt no schema se quiser ser preciso
      }
    });

  } catch (error) {
    console.error("[SELLER_ORDER_PATCH]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao atualizar status do pedido" },
      { status: 500 }
    );
  }
}
