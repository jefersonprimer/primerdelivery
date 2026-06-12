import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  try {
    const userId = request.headers.get("x-user-id");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Usuário não identificado" },
        { status: 401 }
      );
    }

    const addresses = await prisma.address.findMany({
      where: { userId },
    });

    return NextResponse.json({
      success: true,
      data: addresses,
    });
  } catch (error) {
    console.error("[USER_ADDRESSES_GET]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao buscar endereços" },
      { status: 500 }
    );
  }
}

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
    const { street, number, neighborhood, city, state, zipCode } = body;

    if (!street || !number || !neighborhood || !city || !state || !zipCode) {
      return NextResponse.json(
        { success: false, error: "Todos os campos de endereço são obrigatórios" },
        { status: 400 }
      );
    }

    const address = await prisma.address.create({
      data: {
        userId,
        street,
        number,
        neighborhood,
        city,
        state,
        zipCode,
      },
    });

    return NextResponse.json({
      success: true,
      data: address,
    }, { status: 201 });

  } catch (error) {
    console.error("[USER_ADDRESSES_POST]", error);
    return NextResponse.json(
      { success: false, error: "Erro ao criar endereço" },
      { status: 500 }
    );
  }
}
