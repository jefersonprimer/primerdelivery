"use server";

import { prisma } from "@/lib/prisma";

export async function registerRestaurantAction(formData: FormData, userId: string) {
  const restaurantName = formData.get("restaurantName") as string;
  const ownerName = formData.get("ownerName") as string;
  const taxId = formData.get("taxId") as string;
  const phone = formData.get("phone") as string;
  const street = formData.get("street") as string;
  const number = formData.get("number") as string;
  const neighborhood = formData.get("neighborhood") as string;
  const city = formData.get("city") as string;
  const state = formData.get("state") as string;
  const zipCode = formData.get("zipCode") as string;
  const pixKey = formData.get("pixKey") as string;

  if (!userId) {
    return { error: "Usuário não autenticado" };
  }

  try {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return { error: "Usuário não encontrado" };
    }

    const slug = restaurantName
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    // Check if slug already exists, if so append unique id
    let finalSlug = slug;
    const existingSlug = await prisma.restaurant.findUnique({
      where: { slug: finalSlug },
    });
    
    if (existingSlug) {
      finalSlug = `${slug}-${Math.random().toString(36).substr(2, 5)}`;
    }

    const restaurant = await prisma.restaurant.create({
      data: {
        name: restaurantName,
        slug: finalSlug,
        ownerName,
        taxId,
        phone,
        payoutInfo: { pixKey },
        owner: {
          connect: { id: userId },
        },
        address: {
          create: {
            street,
            number,
            neighborhood,
            city,
            state,
            zipCode,
          },
        },
      },
    });

    // Update user role to SELLER
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { role: "SELLER" },
      include: {
        addresses: true
      }
    });

    const address = updatedUser.addresses[0] ? {
      street: updatedUser.addresses[0].street,
      number: updatedUser.addresses[0].number,
      neighborhood: updatedUser.addresses[0].neighborhood,
      city: updatedUser.addresses[0].city,
      state: updatedUser.addresses[0].state,
      zipCode: updatedUser.addresses[0].zipCode,
    } : undefined;

    return {
      success: true,
      restaurant: {
        ...restaurant,
        deliveryFee: Number(restaurant.deliveryFee),
        freeDeliveryThreshold: restaurant.freeDeliveryThreshold ? Number(restaurant.freeDeliveryThreshold) : null,
      },
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
        hasRestaurant: true,
        address,
      },
    };
  } catch (error) {
    console.error("Restaurant registration error:", error);
    return { error: "Ocorreu um erro ao cadastrar o restaurante" };
  }
}

export async function getRestaurantDeliveryInfo(restaurantId: string) {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: {
        deliveryFee: true,
        freeDeliveryThreshold: true,
      },
    });

    if (!restaurant) return null;

    return {
      deliveryFee: Number(restaurant.deliveryFee),
      freeDeliveryThreshold: restaurant.freeDeliveryThreshold ? Number(restaurant.freeDeliveryThreshold) : null,
    };
  } catch (error) {
    console.error("Error fetching restaurant delivery info:", error);
    return null;
  }
}
