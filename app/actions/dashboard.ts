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
        categories: true,
        coupons: {
          include: {
            category: true,
            product: true,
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
      categories: restaurant.categories.map(c => ({ id: c.id, name: c.name })),
      products: restaurant.products.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: Number(p.price),
        category: p.category.name,
        categoryId: p.categoryId,
        image: p.image,
        active: p.active,
      })),
      coupons: restaurant.coupons.map((c) => ({
        id: c.id,
        code: c.code,
        percentage: c.percentage,
        active: c.active,
        scope: c.productId ? "Produto" : c.categoryId ? "Categoria" : "Loja",
        scopeName: c.product?.name || c.category?.name || "Toda a loja",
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

export async function saveCouponAction(formData: FormData, restaurantId: string) {
  const code = formData.get("code") as string;
  const percentage = parseInt(formData.get("percentage") as string);
  const scope = formData.get("scope") as "store" | "category" | "product";
  const scopeId = formData.get("scopeId") as string;

  try {
    const data: any = {
      code,
      percentage,
      restaurantId,
      active: true,
    };

    if (scope === "category") {
      data.categoryId = scopeId;
    } else if (scope === "product") {
      data.productId = scopeId;
    }

    await prisma.coupon.create({
      data,
    });

    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error saving coupon:", error);
    return { error: "Erro ao salvar cupom" };
  }
}

export async function deleteCouponAction(couponId: string) {
  try {
    await prisma.coupon.delete({
      where: { id: couponId },
    });
    revalidatePath("/dashboard");
    return { success: true };
  } catch (error) {
    console.error("Error deleting coupon:", error);
    return { error: "Erro ao excluir cupom" };
  }
}
