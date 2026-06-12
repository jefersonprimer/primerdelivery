import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q");

    const restaurants = await prisma.restaurant.findMany({
      where: query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { description: { contains: query, mode: "insensitive" } },
            ],
          }
        : {},
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        logo: true,
        banner: true,
        phone: true,
      },
      orderBy: { name: "asc" },
    });

    return NextResponse.json({
      success: true,
      data: restaurants,
    });
  } catch (error) {
    console.error("[RESTAURANTS_GET]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao buscar restaurantes" },
      { status: 500 }
    );
  }
}
