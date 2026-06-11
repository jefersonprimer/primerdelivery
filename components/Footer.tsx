import Link from "next/link";

export function Footer() {
  return (
    <footer className="bg-zinc-50 border-t border-zinc-200 py-12 dark:bg-zinc-950 dark:border-zinc-800">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4 lg:grid-cols-5">
          {/* Logo and About */}
          <div className="md:col-span-2 lg:col-span-2">
            <Link href="/" className="text-xl font-bold text-red-600">
              Primer Delivery
            </Link>
            <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400 max-w-xs">
              Sua comida favorita, seus itens de mercado essenciais, entregues
              na sua porta com rapidez e segurança.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Categorias
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link
                  href="/restaurantes"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Restaurantes
                </Link>
              </li>
              <li>
                <Link
                  href="/mercados"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Mercados
                </Link>
              </li>
              <li>
                <Link
                  href="/bebidas"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Bebidas
                </Link>
              </li>
              <li>
                <Link
                  href="/farmacias"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Farmácias
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Primer Delivery
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link
                  href="/sobre"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Sobre nós
                </Link>
              </li>
              <li>
                <Link
                  href="/carreiras"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Carreiras
                </Link>
              </li>
              <li>
                <Link
                  href="/entregador"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Seja um entregador
                </Link>
              </li>
              <li>
                <Link
                  href="/register-restaurant"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Seja um parceiro
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
              Suporte
            </h3>
            <ul className="mt-4 space-y-2">
              <li>
                <Link
                  href="/ajuda"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Central de ajuda
                </Link>
              </li>
              <li>
                <Link
                  href="/seguranca"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Segurança
                </Link>
              </li>
              <li>
                <Link
                  href="/termos"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Termos de uso
                </Link>
              </li>
              <li>
                <Link
                  href="/privacidade"
                  className="text-sm text-zinc-600 hover:text-red-600 dark:text-zinc-400"
                >
                  Privacidade
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-800">
          <p className="text-xs text-zinc-500 text-center">
            © {new Date().getFullYear()} Primer Delivery. Todos os direitos
            reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
