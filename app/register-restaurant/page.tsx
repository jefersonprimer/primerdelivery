"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthContext";
import { MapPin, ArrowLeft, Store, CreditCard, User as UserIcon } from "lucide-react";
import { registerRestaurantAction } from "@/app/actions/restaurant";

export default function RegisterRestaurantPage() {
  const [step, setStep] = useState(1);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    restaurantName: "",
    ownerName: "",
    taxId: "", // CPF or CNPJ
    phone: "",
    street: "",
    number: "",
    neighborhood: "",
    city: "",
    state: "",
    zipCode: "",
    payoutType: "pix",
    pixKey: "",
  });

  const { user, login } = useAuth();
  const router = useRouter();

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (step < 3) {
      setStep(step + 1);
      return;
    }

    if (!user) {
      setError("Você precisa estar logado para cadastrar um restaurante");
      router.push("/login");
      return;
    }

    setError("");
    setIsLoading(true);

    const data = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      data.append(key, value);
    });

    const result = await registerRestaurantAction(data, user.id);

    if (result.success && result.user) {
      login(result.user as any);
      router.push("/dashboard");
    } else {
      setError(result.error || "Erro ao cadastrar restaurante");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 px-6 py-12 dark:bg-zinc-950">
      <div className="w-full max-w-xl space-y-8 rounded-2xl bg-white p-8 shadow-sm dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <div className="text-center">
          <Link href="/" className="text-2xl font-bold text-red-600">
            Primer Delivery
          </Link>
          <h2 className="mt-6 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {step === 1 && "Dados do seu negócio"}
            {step === 2 && "Onde fica seu estabelecimento?"}
            {step === 3 && "Como você quer receber?"}
          </h2>
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
            {step === 1 && "Conte-nos um pouco sobre você e sua loja"}
            {step === 2 && "Precisamos do endereço completo para os clientes te encontrarem"}
            {step === 3 && "Dados essenciais para pagarmos suas vendas"}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-100">
            {error}
          </div>
        )}

        {/* Progress bar */}
        <div className="flex justify-between items-center mb-8 px-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold ${
                step >= s ? 'bg-red-600 text-white' : 'bg-zinc-200 text-zinc-500 dark:bg-zinc-800'
              }`}>
                {s === 1 && <Store className="h-4 w-4" />}
                {s === 2 && <MapPin className="h-4 w-4" />}
                {s === 3 && <CreditCard className="h-4 w-4" />}
              </div>
              {s < 3 && (
                <div className={`h-1 w-12 sm:w-24 mx-2 rounded ${
                  step > s ? 'bg-red-600' : 'bg-zinc-200 dark:bg-zinc-800'
                }`} />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {step === 1 && (
            <>
              <div>
                <label htmlFor="restaurantName" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Nome do Restaurante/Mercado
                </label>
                <input
                  type="text"
                  id="restaurantName"
                  value={formData.restaurantName}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                  placeholder="Ex: Pizzaria do Zé"
                  required
                  disabled={isLoading}
                />
              </div>

              <div>
                <label htmlFor="ownerName" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Nome Completo do Responsável
                </label>
                <input
                  type="text"
                  id="ownerName"
                  value={formData.ownerName}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                  placeholder="Seu nome completo"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="taxId" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    CPF ou CNPJ
                  </label>
                  <input
                    type="text"
                    id="taxId"
                    value={formData.taxId}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                    placeholder="000.000.000-00"
                    required
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Telefone para contato
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                    placeholder="(00) 00000-0000"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2">
                  <label htmlFor="street" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Rua
                  </label>
                  <input
                    type="text"
                    id="street"
                    value={formData.street}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                    placeholder="Av. Brasil"
                    required
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <label htmlFor="number" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Número
                  </label>
                  <input
                    type="text"
                    id="number"
                    value={formData.number}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                    placeholder="123"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="neighborhood" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Bairro
                </label>
                <input
                  type="text"
                  id="neighborhood"
                  value={formData.neighborhood}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                  placeholder="Centro"
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Cidade
                  </label>
                  <input
                    type="text"
                    id="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                    placeholder="Sua cidade"
                    required
                    disabled={isLoading}
                  />
                </div>
                <div>
                  <label htmlFor="state" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    Estado
                  </label>
                  <input
                    type="text"
                    id="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                    placeholder="UF"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="zipCode" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  CEP
                </label>
                <input
                  type="text"
                  id="zipCode"
                  value={formData.zipCode}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                  placeholder="00000-000"
                  required
                  disabled={isLoading}
                />
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div>
                <label htmlFor="pixKey" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">
                  Chave PIX (E-mail, CPF, CNPJ ou Aleatória)
                </label>
                <input
                  type="text"
                  id="pixKey"
                  value={formData.pixKey}
                  onChange={handleInputChange}
                  className="mt-1 block w-full rounded-lg border border-zinc-300 bg-white px-4 py-2 text-zinc-900 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-50"
                  placeholder="Sua chave PIX para receber pagamentos"
                  required
                  disabled={isLoading}
                />
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Usaremos esta chave para transferir os valores das suas vendas automaticamente.
              </p>
            </>
          )}

          <div className="flex gap-3 pt-6">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex items-center justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 focus:outline-none dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                disabled={isLoading}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </button>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? "Cadastrando..." : (step < 3 ? "Próximo passo" : "Concluir cadastro")}
            </button>
          </div>
        </form>

        <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
          Ao se cadastrar, você concorda com os termos de uso do Primer Delivery para parceiros.
        </p>
      </div>
    </div>
  );
}
