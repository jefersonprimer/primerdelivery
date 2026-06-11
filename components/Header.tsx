"use client";

import Link from "next/link";
import { Search } from "./Search";
import { AddressSelector } from "./AddressSelector";
import { User, LogOut } from "lucide-react";
import { useAuth } from "./AuthContext";

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="border-b border-zinc-200 bg-white px-6 py-4 dark:border-zinc-800 dark:bg-black">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8">
        <div className="flex items-center gap-6 flex-1">
          <Link href="/" className="shrink-0 text-xl font-bold text-red-600">
            Primer Delivery
          </Link>

          <nav>
            <ul className="flex items-center gap-8 text-sm font-medium text-zinc-600 dark:text-zinc-400">
              <li>
                <Link href="/" className="transition-colors hover:text-red-600">
                  Início
                </Link>
              </li>
              <li>
                <Link
                  href="/restaurantes"
                  className="transition-colors hover:text-red-600"
                >
                  Restaurantes
                </Link>
              </li>
              <li>
                <Link
                  href="/mercados"
                  className="transition-colors hover:text-red-600"
                >
                  Mercados
                </Link>
              </li>
              {!user && (
                <li>
                  <Link
                    href="/register-restaurant"
                    className="transition-colors hover:text-red-600 font-semibold text-red-600"
                  >
                    Para empresas
                  </Link>
                </li>
              )}
              {user?.hasRestaurant && (
                <li>
                  <Link
                    href="/dashboard"
                    className="transition-colors hover:text-red-600 font-semibold text-red-600"
                  >
                    Dashboard
                  </Link>
                </li>
              )}
            </ul>
          </nav>

          <Search />
          <AddressSelector />
        </div>

        <div className="flex items-center gap-6 shrink-0">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex flex-col items-end">
                <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                  Olá, {user.name.split(" ")[0]}
                </span>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">
                  {user.address?.city}
                </span>
              </div>
              <button
                onClick={logout}
                className="flex items-center justify-center h-10 w-10 rounded-full bg-zinc-100 hover:bg-red-100 hover:text-red-600 dark:bg-zinc-800 dark:hover:bg-red-900/30 transition-colors"
                title="Sair"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center gap-2 text-sm font-medium text-zinc-600 transition-colors hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-500"
            >
              <User className="h-5 w-5" />
              <span>Entrar</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
