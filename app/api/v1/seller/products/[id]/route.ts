import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get("x-user-id");
    const userRole = request.headers.get("x-user-role");
    const { id: productId } = await params;

    if (!userId || userRole !== "SELLER") {
      return NextResponse.json(
        { success: false, error: "Acesso restrito a lojistas" },
        { status: 403 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { restaurant: true }
    });

    if (!product || product.restaurant.ownerId !== userId) {
      return NextResponse.json(
        { success: false, error: "Produto não encontrado ou sem permissão" },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { name, description, price, image, active, categoryName } = body;

    let categoryId = product.categoryId;

    if (categoryName) {
      let category = await prisma.category.findFirst({
        where: { 
          name: categoryName,
          restaurantId: product.restaurantId
        },
      });

      if (!category) {
        category = await prisma.category.create({
          data: {
            name: categoryName,
            restaurantId: product.restaurantId,
          },
        });
      }
      categoryId = category.id;
    }

    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        name: name ?? undefined,
        description: description ?? undefined,
        price: price ?? undefined,
        image: image ?? undefined,
        active: active ?? undefined,
        categoryId,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        ...updatedProduct,
        price: Number(updatedProduct.price)
      },
    });

  } catch (error) {
    console.error("[SELLER_PRODUCT_PATCH]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao atualizar produto" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = request.headers.get("x-user-id");
    const userRole = request.headers.get("x-user-role");
    const { id: productId } = await params;

    if (!userId || userRole !== "SELLER") {
      return NextResponse.json(
        { success: false, error: "Acesso restrito a lojistas" },
        { status: 403 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { restaurant: true }
    });

    if (!product || product.restaurant.ownerId !== userId) {
      return NextResponse.json(
        { success: false, error: "Produto não encontrado ou sem permissão" },
        { status: 404 }
      );
    }

    await prisma.product.delete({
      where: { id: productId },
    });

    return NextResponse.json({
      success: true,
      message: "Produto excluído com sucesso",
    });

  } catch (error) {
    console.error("[SELLER_PRODUCT_DELETE]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao excluir produto" },
      { status: 500 }
    );
  }
}
