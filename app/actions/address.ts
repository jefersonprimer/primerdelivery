"use server";

import { prisma } from "@/lib/prisma";

export type AddressInput = {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
};

export async function updateUserAddressAction(
  userId: string,
  address: AddressInput
) {
  if (!userId) {
    return { error: "Usuário não autenticado" };
  }

  const { street, number, neighborhood, city, state, zipCode } = address;

  if (!street || !number || !neighborhood || !city || !state || !zipCode) {
    return { error: "Preencha todos os campos do endereço" };
  }

  try {
    const existing = await prisma.address.findFirst({
      where: { userId },
    });

    const data = { street, number, neighborhood, city, state, zipCode };

    if (existing) {
      await prisma.address.update({
        where: { id: existing.id },
        data,
      });
    } else {
      await prisma.address.create({
        data: { ...data, userId },
      });
    }

    return { success: true, address: data };
  } catch (error) {
    console.error("Address update error:", error);
    return { error: "Erro ao salvar endereço" };
  }
}
