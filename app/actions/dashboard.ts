"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getDashboardData(userId: string) {
  if (!userId) return { error: "Não autenticado" };

  try {
    const restaurant = await prisma.restaurant.findFirst({
      where: { ownerId: userId },
      include: {
        products: {
          include: {
            category: true,
          },
        },
      },
    });

    if (!restaurant) {
      return { error: "Restaurante não encontrado" };
    }

    return {
      success: true,
      restaurant: {
        id: restaurant.id,
        name: restaurant.name,
        description: restaurant.description,
        phone: restaurant.phone,
        logo: restaurant.logo,
        banner: restaurant.banner,
      },
      products: restaurant.products.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: Number(p.price),
        category: p.category.name,
        image: p.image,
        active: p.active,
      })),
    };
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return { error: "Erro ao buscar dados do dashboard" };
  }
}

export async function saveProductAction(formData: FormData, restaurantId: string, productId?: string) {
  const name = formData.get("name") as string;
  const description = formData.get("description") as string;
  const price = parseFloat(formData.get("price") as string);
  const categoryName = formData.get("category") as string;
  const image = (formData.get("image") as string) || null;

  try {
    // Find or create category
    let category = await prisma.category.findFirst({
      where: { 
        name: categoryName,
        restaurantId: restaurantId
      },
    });

    if (!category) {
      category = await prisma.category.create({
        data: {
          name: categoryName,
          restaurantId: restaurantId,
        },
      });
    }

    if (productId) {
      await prisma.product.update({
        where: { id: productId },
        data: {
          name,
          description,
          price,
          image,
          categoryId: category.id,
        },
      });
    } else {
      await prisma.product.create({
        data: {
          name,
          description,
          price,
          image,
          restaurantId,
          categoryId: category.id,
        },
      });
    }

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error saving product:", error);
    return { error: "Erro ao salvar produto" };
  }
}

export async function deleteProductAction(productId: string) {
  try {
    await prisma.product.delete({
      where: { id: productId },
    });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error deleting product:", error);
    return { error: "Erro ao excluir produto" };
  }
}

export async function updateStoreAction(formData: FormData, restaurantId: string) {
  const name = formData.get("storeName") as string;
  const description = formData.get("storeDescription") as string;
  const phone = formData.get("storePhone") as string;
  const logo = formData.get("storeLogo") as string;
  const banner = formData.get("storeBanner") as string;

  try {
    await prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        name,
        description,
        phone,
        logo,
        banner,
      },
    });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error updating store:", error);
    return { error: "Erro ao atualizar dados da loja" };
  }
}
