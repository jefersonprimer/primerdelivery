import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Usuário não identificado" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { restaurantId, items, paymentMethod } = body;

    // Validações básicas
    if (!restaurantId || !items || !items.length || !paymentMethod) {
      return NextResponse.json(
        { success: false, error: "Dados do pedido incompletos" },
        { status: 400 }
      );
    }

    // Buscar preços atuais dos produtos no banco para evitar fraude/erros
    const productIds = items.map((item: any) => item.productId);
    const [products, restaurant] = await Promise.all([
      prisma.product.findMany({
        where: {
          id: { in: productIds },
          restaurantId: restaurantId,
        },
      }),
      prisma.restaurant.findUnique({
        where: { id: restaurantId },
        select: {
          deliveryFee: true,
          freeDeliveryThreshold: true,
        },
      }),
    ]);

    if (products.length !== productIds.length || !restaurant) {
      return NextResponse.json(
        { success: false, error: "Um ou mais produtos não foram encontrados neste restaurante" },
        { status: 400 }
      );
    }

    // Calcular o total e preparar os itens do pedido
    let subtotal = 0;
    const orderItemsData = items.map((item: any) => {
      const product = products.find((p) => p.id === item.productId);
      const price = Number(product!.price);
      subtotal += price * item.quantity;

      return {
        productId: item.productId,
        quantity: item.quantity,
        price: price,
      };
    });

    const isFreeDelivery = restaurant.freeDeliveryThreshold !== null && subtotal >= Number(restaurant.freeDeliveryThreshold);
    const deliveryFee = isFreeDelivery ? 0 : Number(restaurant.deliveryFee);
    const total = subtotal + deliveryFee;

    // Criar o pedido, itens e pagamento em uma transação
    const order = await prisma.order.create({
      data: {
        userId,
        restaurantId,
        deliveryFee,
        total,
        status: "PENDING",
        items: {
          create: orderItemsData,
        },
        payment: {
          create: {
            method: paymentMethod, // Deve ser um dos valores do Enum PaymentMethod no schema
            status: "PENDING",
            amount: total,
          },
        },
      },
      include: {
        items: true,
        payment: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: order,
    }, { status: 201 });

  } catch (error) {
    console.error("[ORDERS_POST]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao processar o pedido" },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Usuário não identificado" },
        { status: 401 }
      );
    }

    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        restaurant: {
          select: { name: true, logo: true }
        },
        items: {
          include: {
            product: { select: { name: true } }
          }
        },
        payment: true
      },
      orderBy: { createdAt: "desc" }
    });

    // Sanitizar decimais para o JSON
    const sanitizedOrders = orders.map(order => ({
      ...order,
      total: Number(order.total),
      deliveryFee: Number(order.deliveryFee),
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
    console.error("[ORDERS_GET]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao buscar histórico de pedidos" },
      { status: 500 }
    );
  }
}
