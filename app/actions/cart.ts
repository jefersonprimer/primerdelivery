"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function syncCart(userId: string, restaurantId: string | null, items: any[]) {
  try {
    if (!userId) return { error: "User not authenticated" };

    // Find or create cart for user
    let cart = await prisma.cart.findUnique({
      where: { userId },
      include: { items: true }
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          userId,
          restaurantId,
        },
        include: { items: true }
      });
    } else {
      // Update restaurantId if changed
      if (cart.restaurantId !== restaurantId) {
        await prisma.cart.update({
          where: { id: cart.id },
          data: { restaurantId }
        });
      }
    }

    // Delete existing items and recreate them (simpler than syncing individual items for now)
    await prisma.cartItem.deleteMany({
      where: { cartId: cart.id }
    });

    if (items.length > 0) {
      await prisma.cartItem.createMany({
        data: items.map(item => ({
          cartId: cart!.id,
          productId: item.productId,
          quantity: item.quantity,
        }))
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Error syncing cart:", error);
    return { error: "Failed to sync cart" };
  }
}

export async function getCart(userId: string) {
  try {
    const cart = await prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    });

    if (!cart) return null;

    return {
      restaurantId: cart.restaurantId,
      items: cart.items.map(item => ({
        productId: item.productId,
        name: item.product.name,
        price: Number(item.product.price),
        image: item.product.image,
        quantity: item.quantity,
        restaurantId: cart.restaurantId
      }))
    };
  } catch (error) {
    console.error("Error fetching cart:", error);
    return null;
  }
}

export async function validateCouponAction(code: string, restaurantId: string) {
  try {
    const coupon = await prisma.coupon.findFirst({
      where: {
        code: {
          equals: code,
          mode: 'insensitive'
        },
        restaurantId,
        active: true,
      },
    });

    if (!coupon) {
      return { error: "Cupom inválido ou expirado" };
    }

    return {
      success: true,
      coupon: {
        id: coupon.id,
        code: coupon.code,
        percentage: coupon.percentage,
        categoryId: coupon.categoryId,
        productId: coupon.productId,
      }
    };
  } catch (error) {
    console.error("Error validating coupon:", error);
    return { error: "Erro ao validar cupom" };
  }
}
