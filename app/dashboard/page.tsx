"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Package, 
  LayoutDashboard, 
  Settings, 
  ChevronRight,
  MoreVertical,
  Store,
  Ticket,
  Tags
} from "lucide-react";
import { useAuth } from "@/components/AuthContext";
import { ImageUploader } from "@/components/ImageUploader";
import { OpeningHoursEditor } from "@/components/OpeningHoursEditor";
import { 
  getDashboardData, 
  saveProductAction, 
  deleteProductAction, 
  updateStoreAction,
  saveCouponAction,
  deleteCouponAction,
  saveCategoryAction,
  deleteCategoryAction
} from "@/app/actions/dashboard";

export default function VendorDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"products" | "categories" | "store" | "coupons">("products");
  const [products, setProducts] = useState<any[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [storeData, setStoreData] = useState<any>(null);
  const [hours, setHours] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [isAddingCoupon, setIsAddingCoupon] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [currentProduct, setCurrentProduct] = useState<any>(null);
  const [currentCategory, setCurrentCategory] = useState<any>(null);
  const [productImage, setProductImage] = useState("");

  useEffect(() => {
    async function loadData() {
      if (user?.id) {
        const result = await getDashboardData(user.id);
        if (result.success) {
          setProducts(result.products || []);
          setCoupons(result.coupons || []);
          setCategories(result.categories || []);
          setStoreData(result.restaurant);
          setHours(result.restaurant.openingHours);
        }
        setIsLoading(false);
      }
    }
    loadData();
  }, [user]);

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este produto?")) {
      const result = await deleteProductAction(id);
      if (result.success) {
        setProducts(products.filter(p => p.id !== id));
      } else {
        alert(result.error);
      }
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeData?.id) return;
    
    setIsSaving(true);
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    
    // Normalize price (replace comma with dot)
    const priceStr = formData.get("price") as string;
    if (priceStr) {
      const normalizedPrice = priceStr.replace(",", ".");
      formData.set("price", normalizedPrice);
    }
    
    // Get category name from the ID
    const categoryId = formData.get("category") as string;
    const category = categories.find(c => c.id === categoryId);
    if (category) {
      formData.set("category", category.name);
    }

    formData.set("image", productImage);
    
    const result = await saveProductAction(formData, storeData.id, currentProduct?.id);

    if (result.success) {
      // Refresh data
      const refresh = await getDashboardData(user!.id);
      if (refresh.success) {
        setProducts(refresh.products || []);
      }
      closeProductForm();
    } else {
      alert(result.error);
    }
    setIsSaving(false);
  };

  const openProductForm = (product: any | null) => {
    setCurrentProduct(product);
    setProductImage(product?.image || "");
    setIsEditing(true);
  };

  const closeProductForm = () => {
    setIsEditing(false);
    setCurrentProduct(null);
    setProductImage("");
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeData?.id) return;

    setIsSaving(true);
    const form = e.target as HTMLFormElement;
    const name = form.categoryName.value;

    const result = await saveCategoryAction(name, storeData.id, currentCategory?.id);

    if (result.success) {
      const refresh = await getDashboardData(user!.id);
      if (refresh.success) {
        setCategories(refresh.categories || []);
      }
      setIsEditingCategory(false);
      setCurrentCategory(null);
    } else {
      alert(result.error);
    }
    setIsSaving(false);
  };

  const handleDeleteCategory = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir esta categoria?")) {
      const result = await deleteCategoryAction(id);
      if (result.success) {
        setCategories(categories.filter(c => c.id !== id));
      } else {
        alert(result.error);
      }
    }
  };

  const handleSaveStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeData?.id) return;

    setIsSaving(true);
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    formData.set("openingHours", JSON.stringify(hours));
    
    const result = await updateStoreAction(formData, storeData.id);
    
    if (result.success) {
      const refresh = await getDashboardData(user!.id);
      if (refresh.success) {
        setStoreData(refresh.restaurant);
        setHours(refresh.restaurant.openingHours);
      }
      alert("Dados da loja atualizados com sucesso!");
    } else {
      alert(result.error);
    }
    setIsSaving(false);
  };

  const handleSaveCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!storeData?.id) return;

    setIsSaving(true);
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    const result = await saveCouponAction(formData, storeData.id);

    if (result.success) {
      const refresh = await getDashboardData(user!.id);
      if (refresh.success) {
        setCoupons(refresh.coupons || []);
      }
      setIsAddingCoupon(false);
    } else {
      alert(result.error);
    }
    setIsSaving(false);
  };

  const handleDeleteCoupon = async (id: string) => {
    if (confirm("Tem certeza que deseja excluir este cupom?")) {
      const result = await deleteCouponAction(id);
      if (result.success) {
        setCoupons(coupons.filter(c => c.id !== id));
      } else {
        alert(result.error);
      }
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-zinc-950 text-zinc-500">
        Carregando painel...
      </div>
    );
  }

  if (!storeData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-zinc-950 space-y-4">
        <p className="text-zinc-500 font-medium">Você ainda não possui um restaurante cadastrado.</p>
        <Link 
          href="/register-restaurant" 
          className="bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition-colors"
        >
          Cadastrar Restaurante
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <div className="flex">
        {/* Sidebar */}
        <aside className="w-64 min-h-screen bg-white border-r border-zinc-200 p-6 dark:bg-zinc-900 dark:border-zinc-800 hidden md:block">
          <Link href="/" className="text-xl font-bold text-red-600 block mb-10">
            Primer Delivery
          </Link>
          
          <nav className="space-y-1">
            <button 
              onClick={() => setActiveTab("products")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-colors ${
                activeTab === "products" 
                ? "bg-red-50 text-red-600 dark:bg-red-900/20" 
                : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              <Package className="h-5 w-5" />
              Produtos
            </button>
            <button 
              onClick={() => setActiveTab("categories")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-colors ${
                activeTab === "categories" 
                ? "bg-red-50 text-red-600 dark:bg-red-900/20" 
                : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              <Tags className="h-5 w-5" />
              Categorias
            </button>
            <button 
              onClick={() => setActiveTab("store")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-colors ${
                activeTab === "store" 
                ? "bg-red-50 text-red-600 dark:bg-red-900/20" 
                : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              <Store className="h-5 w-5" />
              Dados da Loja
            </button>
            <button 
              onClick={() => setActiveTab("coupons")}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-lg font-medium transition-colors ${
                activeTab === "coupons" 
                ? "bg-red-50 text-red-600 dark:bg-red-900/20" 
                : "text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800"
              }`}
            >
              <Ticket className="h-5 w-5" />
              Cupons
            </button>
            <Link href="#" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors">
              <Settings className="h-5 w-5" />
              Configurações
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8">
          <div className="max-w-5xl mx-auto">
            {activeTab === "products" ? (
              <>
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                  <div>
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Gerenciar Produtos</h1>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Adicione, edite ou remova itens do seu cardápio</p>
                  </div>
                  
                  <button 
                    onClick={() => openProductForm(null)}
                    className="flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition-colors shadow-sm"
                  >
                    <Plus className="h-5 w-5" />
                    Novo Produto
                  </button>
                </header>

                <div className="bg-white p-4 rounded-xl border border-zinc-200 mb-6 dark:bg-zinc-900 dark:border-zinc-800 flex flex-col md:flex-row gap-4">
                  <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400" />
                    <input 
                      type="text"
                      placeholder="Buscar produto por nome ou categoria..."
                      className="w-full pl-10 pr-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden dark:bg-zinc-900 dark:border-zinc-800 shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-zinc-50 border-b border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Produto</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Categoria</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Preço</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {filteredProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800">
                                {product.image ? (
                                  <img
                                    src={product.image}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center text-zinc-400">
                                    <Package className="h-5 w-5" />
                                  </div>
                                )}
                              </div>
                              <div className="flex flex-col">
                                <span className="font-semibold text-zinc-900 dark:text-zinc-50">{product.name}</span>
                                <span className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1">{product.description}</span>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-300">
                              {product.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-zinc-900 dark:text-zinc-50 font-medium">
                            R$ {product.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => openProductForm(product)}
                                className="p-2 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors dark:hover:bg-blue-900/20"
                              >
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleDelete(product.id)}
                                className="p-2 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors dark:hover:bg-red-900/20"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filteredProducts.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">
                            Nenhum produto encontrado.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            ) : activeTab === "categories" ? (
              <div className="space-y-8">
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Gerenciar Categorias</h1>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Organize seus produtos em categorias para facilitar a navegação</p>
                  </div>
                  
                  <button 
                    onClick={() => {
                      setCurrentCategory(null);
                      setIsEditingCategory(true);
                    }}
                    className="flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition-colors shadow-sm"
                  >
                    <Plus className="h-5 w-5" />
                    Nova Categoria
                  </button>
                </header>

                <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden dark:bg-zinc-900 dark:border-zinc-800 shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-zinc-50 border-b border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Nome</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Produtos</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {categories.map((category) => (
                        <tr key={category.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                          <td className="px-6 py-4 font-semibold text-zinc-900 dark:text-zinc-50">
                            {category.name}
                          </td>
                          <td className="px-6 py-4 text-zinc-500 dark:text-zinc-400">
                            {products.filter(p => p.categoryId === category.id).length} itens
                          </td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex justify-end gap-2">
                              <button 
                                onClick={() => {
                                  setCurrentCategory(category);
                                  setIsEditingCategory(true);
                                }}
                                className="p-2 text-zinc-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors dark:hover:bg-blue-900/20"
                              >
                                <Edit2 className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteCategory(category.id)}
                                className="p-2 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors dark:hover:bg-red-900/20"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {categories.length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-6 py-12 text-center text-zinc-500">
                            Nenhuma categoria cadastrada ainda.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : activeTab === "store" ? (
              <div className="space-y-8">
                <header>
                  <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Dados da Loja</h1>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">Atualize as informações públicas e identidade visual da sua loja</p>
                </header>

                <form onSubmit={handleSaveStore} className="bg-white rounded-xl border border-zinc-200 dark:bg-zinc-900 dark:border-zinc-800 shadow-sm overflow-hidden">
                  <div className="p-6 space-y-8">
                    <div className="flex items-center gap-4 p-4 rounded-xl border border-red-100 bg-red-50/50 dark:border-red-900/20 dark:bg-red-900/10">
                      <div className="flex-1">
                        <h4 className="font-semibold text-red-900 dark:text-red-400">Status da Loja</h4>
                        <p className="text-sm text-red-700 dark:text-red-500">Se marcado como fechado, os usuários não poderão fazer pedidos, independentemente do horário.</p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                          type="checkbox" 
                          name="isManualClosed"
                          value="true"
                          defaultChecked={storeData.isManualClosed}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-zinc-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 dark:peer-focus:ring-red-800 rounded-full peer dark:bg-zinc-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-red-600"></div>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Nome da Loja</label>
                        <input 
                          name="storeName"
                          defaultValue={storeData.name}
                          required
                          disabled={isSaving}
                          className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Telefone de Contato</label>
                        <input 
                          name="storePhone"
                          defaultValue={storeData.phone || ""}
                          disabled={isSaving}
                          className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Taxa de Entrega (R$)</label>
                        <input 
                          name="deliveryFee"
                          type="number"
                          step="0.01"
                          defaultValue={storeData.deliveryFee}
                          disabled={isSaving}
                          className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Entrega Grátis acima de (R$)</label>
                        <input 
                          name="freeDeliveryThreshold"
                          type="number"
                          step="0.01"
                          defaultValue={storeData.freeDeliveryThreshold || ""}
                          placeholder="Ex: 50.00 (deixe vazio para desativar)"
                          disabled={isSaving}
                          className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Descrição</label>
                      <textarea 
                        name="storeDescription"
                        defaultValue={storeData.description || ""}
                        rows={3}
                        disabled={isSaving}
                        className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50"
                      />
                    </div>

                    <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800">
                      <OpeningHoursEditor value={hours} onChange={setHours} />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">URL do Logo (Cloudinary)</label>
                        <input 
                          name="storeLogo"
                          defaultValue={storeData.logo || ""}
                          disabled={isSaving}
                          placeholder="https://res.cloudinary.com/..."
                          className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50"
                        />
                        {storeData.logo && (
                          <div className="mt-2 h-20 w-20 rounded-lg border border-zinc-200 overflow-hidden dark:border-zinc-800">
                             <img src={storeData.logo} alt="Preview Logo" className="h-full w-full object-cover" />
                          </div>
                        )}
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">URL do Banner (Cloudinary)</label>
                        <input 
                          name="storeBanner"
                          defaultValue={storeData.banner || ""}
                          disabled={isSaving}
                          placeholder="https://res.cloudinary.com/..."
                          className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50"
                        />
                        {storeData.banner && (
                          <div className="mt-2 h-20 w-full rounded-lg border border-zinc-200 overflow-hidden dark:border-zinc-800">
                             <img src={storeData.banner} alt="Preview Banner" className="h-full w-full object-cover" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="px-6 py-4 bg-zinc-50 border-t border-zinc-200 dark:bg-zinc-800/50 dark:border-zinc-700 flex justify-end">
                    <button 
                      type="submit"
                      disabled={isSaving}
                      className="bg-red-600 text-white px-6 py-2.5 rounded-lg font-semibold hover:bg-red-700 shadow-sm transition-colors disabled:opacity-50"
                    >
                      {isSaving ? "Salvando..." : "Salvar Alterações"}
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="space-y-8">
                <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">Gerenciar Cupons</h1>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">Crie cupons de desconto para sua loja, categorias ou produtos</p>
                  </div>
                  
                  <button 
                    onClick={() => setIsAddingCoupon(true)}
                    className="flex items-center justify-center gap-2 bg-red-600 text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-red-700 transition-colors shadow-sm"
                  >
                    <Plus className="h-5 w-5" />
                    Novo Cupom
                  </button>
                </header>

                <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden dark:bg-zinc-900 dark:border-zinc-800 shadow-sm">
                  <table className="w-full text-left">
                    <thead className="bg-zinc-50 border-b border-zinc-200 dark:bg-zinc-800 dark:border-zinc-700">
                      <tr>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Código</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Desconto</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider">Aplicável a</th>
                        <th className="px-6 py-4 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800">
                      {coupons.map((coupon) => (
                        <tr key={coupon.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                          <td className="px-6 py-4">
                            <span className="font-mono font-bold text-red-600 bg-red-50 px-2 py-1 rounded dark:bg-red-900/20">
                              {coupon.code}
                            </span>
                          </td>
                          <td className="px-6 py-4 font-bold text-zinc-900 dark:text-zinc-50">
                            {coupon.percentage}%
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{coupon.scope}</span>
                              <span className="text-xs text-zinc-500 dark:text-zinc-400">{coupon.scopeName}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button 
                              onClick={() => handleDeleteCoupon(coupon.id)}
                              className="p-2 text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors dark:hover:bg-red-900/20"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                      {coupons.length === 0 && (
                        <tr>
                          <td colSpan={4} className="px-6 py-12 text-center text-zinc-500">
                            Nenhum cupom cadastrado ainda.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Edit/Create Modal Overlay */}
      {isEditing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl dark:bg-zinc-900 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                {currentProduct ? "Editar Produto" : "Novo Produto"}
              </h3>
              <button onClick={closeProductForm} className="text-zinc-400 hover:text-zinc-600">
                <Plus className="h-6 w-6 rotate-45" />
              </button>
            </div>
            
            <form onSubmit={handleSaveProduct} className="p-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="md:col-span-2">
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-0.5">Nome do Produto</label>
                  <input 
                    name="name"
                    defaultValue={currentProduct?.name}
                    required
                    disabled={isSaving}
                    placeholder="Ex: Burger Clássico"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50 text-sm"
                  />
                </div>
                
                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-0.5">Preço (R$)</label>
                  <input 
                    name="price"
                    type="text"
                    inputMode="decimal"
                    defaultValue={currentProduct?.price?.toString().replace(".", ",")}
                    required
                    disabled={isSaving}
                    placeholder="0,00"
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50 text-sm font-medium"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-0.5">Categoria</label>
                  <select 
                    name="category"
                    defaultValue={currentProduct?.categoryId || (categories[0]?.id)}
                    disabled={isSaving || categories.length === 0}
                    className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50 text-sm"
                  >
                    {categories.length === 0 && (
                      <option value="">Crie uma categoria primeiro</option>
                    )}
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-0.5">Descrição</label>
                <textarea 
                  name="description"
                  defaultValue={currentProduct?.description}
                  rows={2}
                  disabled={isSaving}
                  placeholder="Descreva os ingredientes..."
                  className="w-full px-3 py-1.5 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50 text-sm"
                />
              </div>

              <ImageUploader
                value={productImage}
                onChange={setProductImage}
                disabled={isSaving}
                folder="primerdelivery/products"
                label="Imagem do produto"
              />

              <div className="flex gap-3 pt-1">
                <button 
                  type="button"
                  onClick={closeProductForm}
                  disabled={isSaving}
                  className="flex-1 px-4 py-2 rounded-lg border border-zinc-300 text-zinc-700 font-bold text-xs hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 px-4 py-2 rounded-lg bg-red-600 text-white font-bold text-xs hover:bg-red-700 shadow-sm disabled:opacity-50"
                >
                  {isSaving ? "Salvando..." : "Salvar Produto"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {isEditingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl dark:bg-zinc-900 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                {currentCategory ? "Editar Categoria" : "Nova Categoria"}
              </h3>
              <button onClick={() => setIsEditingCategory(false)} className="text-zinc-400 hover:text-zinc-600">
                <Plus className="h-6 w-6 rotate-45" />
              </button>
            </div>
            
            <form onSubmit={handleSaveCategory} className="p-5 space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-zinc-500 uppercase mb-1">Nome da Categoria</label>
                <input 
                  name="categoryName"
                  defaultValue={currentCategory?.name}
                  required
                  autoFocus
                  disabled={isSaving}
                  placeholder="Ex: Bebidas, Carnes, Molhos..."
                  className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50 text-sm"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button 
                  type="button"
                  onClick={() => setIsEditingCategory(false)}
                  disabled={isSaving}
                  className="flex-1 px-4 py-2 rounded-lg border border-zinc-300 text-zinc-700 font-bold text-xs hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 px-4 py-2 rounded-lg bg-red-600 text-white font-bold text-xs hover:bg-red-700 shadow-sm disabled:opacity-50"
                >
                  {isSaving ? "Salvando..." : "Salvar Categoria"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Coupon Modal */}
      {isAddingCoupon && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-xl dark:bg-zinc-900 overflow-hidden">
            <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
                Novo Cupom de Desconto
              </h3>
              <button onClick={() => setIsAddingCoupon(false)} className="text-zinc-400 hover:text-zinc-600">
                <Plus className="h-6 w-6 rotate-45" />
              </button>
            </div>
            
            <form onSubmit={handleSaveCoupon} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Código do Cupom</label>
                  <input 
                    name="code"
                    placeholder="Ex: PROMO10"
                    required
                    disabled={isSaving}
                    className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50 uppercase"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Desconto (%)</label>
                  <input 
                    name="percentage"
                    type="number"
                    min="1"
                    max="100"
                    required
                    disabled={isSaving}
                    className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Aplicar a</label>
                <select 
                  name="scope"
                  required
                  disabled={isSaving}
                  onChange={(e) => {
                    const select = document.getElementById('scope-id-select') as HTMLSelectElement;
                    if (e.target.value === 'store') {
                      select.disabled = true;
                      select.required = false;
                    } else {
                      select.disabled = false;
                      select.required = true;
                    }
                  }}
                  className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50"
                >
                  <option value="store">Toda a loja</option>
                  <option value="category">Categoria específica</option>
                  <option value="product">Produto específico</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">Selecionar Item (se aplicável)</label>
                <select 
                  id="scope-id-select"
                  name="scopeId"
                  disabled={true}
                  className="w-full px-4 py-2 rounded-lg border border-zinc-300 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700 dark:text-zinc-50 disabled:bg-zinc-100 dark:disabled:bg-zinc-800/50"
                >
                  <optgroup label="Categorias">
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </optgroup>
                  <optgroup label="Produtos">
                    {products.map(prod => (
                      <option key={prod.id} value={prod.id}>{prod.name}</option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsAddingCoupon(false)}
                  disabled={isSaving}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-zinc-300 text-zinc-700 font-semibold hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  disabled={isSaving}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 shadow-sm disabled:opacity-50"
                >
                  {isSaving ? "Salvando..." : "Criar Cupom"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
