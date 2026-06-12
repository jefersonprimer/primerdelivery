import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "./lib/auth";

export async function middleware(request: NextRequest) {
  // Aplicar apenas para rotas da API v1
  if (request.nextUrl.pathname.startsWith("/api/v1")) {
    
    // Lista de rotas públicas (que não precisam de token)
    const publicRoutes = [
      "/api/v1/auth/login",
      "/api/v1/auth/register",
      "/api/v1/restaurants" // Listagem é pública, mas [slug] pode ser protegida ou não
    ];

    const isPublicRoute = publicRoutes.some(route => 
      request.nextUrl.pathname === route || 
      (route === "/api/v1/restaurants" && request.nextUrl.pathname.startsWith("/api/v1/restaurants"))
    );

    if (isPublicRoute) {
      return NextResponse.next();
    }

    const authHeader = request.headers.get("authorization");
    const token = authHeader?.split(" ")[1];

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token não fornecido" },
        { status: 401 }
      );
    }

    const payload = await verifyToken(token);

    if (!payload) {
      return NextResponse.json(
        { success: false, error: "Token inválido ou expirado" },
        { status: 401 }
      );
    }

    // Injetar o ID do usuário e role nos headers para os handlers usarem
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-user-id", payload.id as string);
    requestHeaders.set("x-user-role", payload.role as string);

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/api/v1/:path*",
};
