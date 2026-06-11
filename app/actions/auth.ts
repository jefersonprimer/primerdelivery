"use server";

import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!email || !password) {
    return { error: "E-mail e senha são obrigatórios" };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        addresses: true,
        restaurants: { select: { id: true }, take: 1 },
      },
    });

    if (!user) {
      return { error: "E-mail ou senha inválidos" };
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return { error: "E-mail ou senha inválidos" };
    }

    // Return user data (excluding password)
    const { password: _, ...userWithoutPassword } = user;
    
    // Convert addresses to the format expected by AuthContext
    const address = user.addresses[0] ? {
      street: user.addresses[0].street,
      number: user.addresses[0].number,
      neighborhood: user.addresses[0].neighborhood,
      city: user.addresses[0].city,
      state: user.addresses[0].state,
      zipCode: user.addresses[0].zipCode,
    } : undefined;

    return {
      success: true,
      user: {
        id: userWithoutPassword.id,
        name: userWithoutPassword.name,
        email: userWithoutPassword.email,
        role: userWithoutPassword.role,
        hasRestaurant: user.restaurants.length > 0,
        address,
      },
    };
  } catch (error) {
    console.error("Login error:", error);
    return { error: "Ocorreu um erro ao fazer login" };
  }
}

export async function signupAction(formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const street = formData.get("street") as string;
  const number = formData.get("number") as string;
  const neighborhood = formData.get("neighborhood") as string;
  const city = formData.get("city") as string;
  const state = formData.get("state") as string;
  const zipCode = formData.get("zipCode") as string;

  if (!name || !email || !password || !street || !number || !neighborhood || !city || !state || !zipCode) {
    return { error: "Todos os campos são obrigatórios" };
  }

  try {
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return { error: "Este e-mail já está em uso" };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        addresses: {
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
      include: {
        addresses: true,
      },
    });

    const { password: _, ...userWithoutPassword } = user;

    return {
      success: true,
      user: {
        id: userWithoutPassword.id,
        name: userWithoutPassword.name,
        email: userWithoutPassword.email,
        role: userWithoutPassword.role,
        hasRestaurant: false,
        address: {
          street,
          number,
          neighborhood,
          city,
          state,
          zipCode,
        },
      },
    };
  } catch (error) {
    console.error("Signup error:", error);
    return { error: "Ocorreu um erro ao criar conta" };
  }
}
