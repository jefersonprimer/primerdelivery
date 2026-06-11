"use client";

import { useState } from "react";
import Link from "next/link";
import {
  MapPin,
  Search as SearchIcon,
  Navigation,
  ChevronDown,
  X,
  Loader2,
} from "lucide-react";
import { useAuth } from "./AuthContext";
import { updateUserAddressAction } from "@/app/actions/address";

type AddressForm = {
  street: string;
  number: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;
};

const emptyAddress: AddressForm = {
  street: "",
  number: "",
  neighborhood: "",
  city: "",
  state: "",
  zipCode: "",
};

function formatZipCode(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

async function fetchAddressByZipCode(zipCode: string) {
  const digits = zipCode.replace(/\D/g, "");
  if (digits.length !== 8) return null;

  const response = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
  const data = await response.json();

  if (data.erro) return null;

  return {
    street: data.logradouro || "",
    neighborhood: data.bairro || "",
    city: data.localidade || "",
    state: data.uf || "",
    zipCode: formatZipCode(digits),
  };
}

export function AddressSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState<AddressForm>(emptyAddress);
  const [error, setError] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { user, updateAddress } = useAuth();

  const currentAddress = user?.address
    ? `${user.address.street}, ${user.address.number}`
    : "Informe seu endereço";

  const openModal = () => {
    setIsOpen(true);
    setIsEditing(false);
    setError("");
    setSearchQuery("");
    setForm(user?.address ?? emptyAddress);
  };

  const closeModal = () => {
    setIsOpen(false);
    setIsEditing(false);
    setError("");
    setSearchQuery("");
  };

  const startEditing = () => {
    setIsEditing(true);
    setForm(user?.address ?? emptyAddress);
    setSearchQuery(user?.address?.zipCode ?? "");
    setError("");
  };

  const handleSearch = async () => {
    setError("");
    setIsSearching(true);

    try {
      const result = await fetchAddressByZipCode(searchQuery);
      if (!result) {
        setError("CEP não encontrado. Verifique e tente novamente.");
        return;
      }

      setForm((prev) => ({
        ...prev,
        ...result,
        number: prev.number,
      }));
      setIsEditing(true);
    } catch {
      setError("Não foi possível buscar o endereço. Tente novamente.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError("Seu navegador não suporta geolocalização.");
      return;
    }

    setError("");
    setIsSearching(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
            { headers: { "Accept-Language": "pt-BR" } }
          );
          const data = await response.json();
          const addr = data.address ?? {};

          setForm((prev) => ({
            ...prev,
            street:
              addr.road ||
              addr.pedestrian ||
              addr.residential ||
              prev.street,
            neighborhood:
              addr.suburb ||
              addr.neighbourhood ||
              addr.quarter ||
              prev.neighborhood,
            city: addr.city || addr.town || addr.village || prev.city,
            state: addr["ISO3166-2-lvl4"]?.replace("BR-", "") || prev.state,
            zipCode: addr.postcode
              ? formatZipCode(addr.postcode)
              : prev.zipCode,
          }));
          setIsEditing(true);
        } catch {
          setError("Não foi possível obter seu endereço pela localização.");
        } finally {
          setIsSearching(false);
        }
      },
      () => {
        setError("Permissão de localização negada.");
        setIsSearching(false);
      }
    );
  };

  const handleSave = async () => {
    if (!user) return;

    setError("");
    setIsSaving(true);

    const result = await updateUserAddressAction(user.id, form);

    if (result.success && result.address) {
      updateAddress(result.address);
      closeModal();
    } else {
      setError(result.error || "Erro ao salvar endereço");
    }

    setIsSaving(false);
  };

  return (
    <>
      <button
        onClick={openModal}
        className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-700 dark:text-zinc-300 shrink-0 max-w-[280px]"
      >
        <MapPin className="h-5 w-5 text-red-600 shrink-0" />
        <span className="text-sm font-medium truncate">{currentAddress}</span>
        <ChevronDown className="h-4 w-4 text-zinc-400 shrink-0" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="text-lg font-semibold">
                Onde você quer receber seu pedido?
              </h2>
              <button
                onClick={closeModal}
                className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 space-y-6">
              {user ? (
                <>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <SearchIcon className="h-4 w-4 text-zinc-400" />
                    </div>
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) =>
                        setSearchQuery(formatZipCode(e.target.value))
                      }
                      onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                      placeholder="Buscar por CEP"
                      className="block w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-24 text-sm focus:border-red-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                    />
                    <button
                      onClick={handleSearch}
                      disabled={isSearching}
                      className="absolute inset-y-1 right-1 px-3 rounded-md bg-red-600 text-white text-xs font-semibold hover:bg-red-700 disabled:opacity-50"
                    >
                      {isSearching ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Buscar"
                      )}
                    </button>
                  </div>

                  <button
                    onClick={handleUseLocation}
                    disabled={isSearching}
                    className="flex items-center gap-3 w-full p-2 text-left hover:text-red-600 transition-colors group disabled:opacity-50"
                  >
                    <div className="p-2 rounded-full bg-zinc-100 dark:bg-zinc-800 group-hover:bg-red-50 dark:group-hover:bg-red-900/20">
                      <Navigation className="h-5 w-5 text-zinc-600 dark:text-zinc-400 group-hover:text-red-600" />
                    </div>
                    <p className="text-sm font-medium">Usar minha localização</p>
                  </button>

                  {error && (
                    <p className="text-sm text-red-600 font-medium">{error}</p>
                  )}

                  {!isEditing && user.address && (
                    <div className="space-y-3">
                      <div className="p-4 rounded-xl border border-red-100 bg-red-50 dark:border-red-900/30 dark:bg-red-900/10">
                        <p className="text-xs font-semibold text-red-600 uppercase tracking-wider mb-2">
                          Endereço atual
                        </p>
                        <div className="flex items-start gap-3">
                          <MapPin className="h-5 w-5 text-red-600 mt-0.5" />
                          <div>
                            <p className="text-sm font-bold text-zinc-900 dark:text-zinc-50">
                              {user.address.street}, {user.address.number}
                            </p>
                            <p className="text-xs text-zinc-600 dark:text-zinc-400">
                              {user.address.neighborhood}, {user.address.city} -{" "}
                              {user.address.state}
                            </p>
                            <p className="text-xs text-zinc-500">
                              CEP {user.address.zipCode}
                            </p>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={startEditing}
                        className="w-full py-2.5 text-sm font-semibold text-red-600 hover:text-red-700"
                      >
                        Alterar endereço
                      </button>
                    </div>
                  )}

                  {(isEditing || !user.address) && (
                    <div className="space-y-3 border-t border-zinc-100 dark:border-zinc-800 pt-4">
                      <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                        {user.address ? "Novo endereço" : "Cadastrar endereço"}
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="col-span-2">
                          <input
                            type="text"
                            placeholder="Rua"
                            value={form.street}
                            onChange={(e) =>
                              setForm((prev) => ({
                                ...prev,
                                street: e.target.value,
                              }))
                            }
                            className="w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-red-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                          />
                        </div>
                        <input
                          type="text"
                          placeholder="Número"
                          value={form.number}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              number: e.target.value,
                            }))
                          }
                          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-red-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                        />
                        <input
                          type="text"
                          placeholder="CEP"
                          value={form.zipCode}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              zipCode: formatZipCode(e.target.value),
                            }))
                          }
                          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-red-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                        />
                        <input
                          type="text"
                          placeholder="Bairro"
                          value={form.neighborhood}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              neighborhood: e.target.value,
                            }))
                          }
                          className="col-span-2 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-red-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                        />
                        <input
                          type="text"
                          placeholder="Cidade"
                          value={form.city}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              city: e.target.value,
                            }))
                          }
                          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-red-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                        />
                        <input
                          type="text"
                          placeholder="UF"
                          maxLength={2}
                          value={form.state}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              state: e.target.value.toUpperCase(),
                            }))
                          }
                          className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:border-red-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900"
                        />
                      </div>

                      <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-colors disabled:opacity-50"
                      >
                        {isSaving ? "Salvando..." : "Salvar endereço"}
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="text-center space-y-1 pt-2">
                    <p className="text-sm font-semibold text-zinc-500">
                      Já tem um endereço salvo?
                    </p>
                    <p className="text-xs text-zinc-400">
                      Entre na sua conta para selecionar seu endereço
                    </p>
                  </div>
                  <Link
                    href="/login"
                    onClick={closeModal}
                    className="block w-full py-3 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-colors text-center"
                  >
                    Entrar ou cadastrar
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
