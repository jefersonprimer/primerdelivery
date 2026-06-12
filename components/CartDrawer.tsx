"use client";

import { useCart } from "@/components/CartContext";
import { ShoppingBag, X, Plus, Minus, Trash2, Ticket } from "lucide-react";
import { useState } from "react";
import { RemoteImage } from "./RemoteImage";
import { validateCouponAction } from "@/app/actions/cart";

export function CartDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [couponError, setCouponError] = useState("");

  const { 
    items, 
    removeItem, 
    updateQuantity, 
    total, 
    subtotal,
    discount,
    deliveryCost,
    freeDeliveryThreshold,
    itemCount, 
    restaurantId,
    appliedCoupon,
    applyCoupon,
    removeCoupon
  } = useCart();

  const handleApplyCoupon = async () => {
    if (!couponCode || !restaurantId) return;
    
    setIsValidating(true);
    setCouponError("");
    
    const result = await validateCouponAction(couponCode, restaurantId);
    
    if (result.success) {
      applyCoupon(result.coupon);
      setCouponCode("");
    } else {
      setCouponError(result.error || "Erro ao aplicar cupom");
    }
    setIsValidating(false);
  };

  if (itemCount === 0 && !isOpen) return null;

  return (
    <>
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-red-600 text-white px-6 py-4 rounded-full shadow-2xl hover:bg-red-700 transition-all transform hover:scale-105 active:scale-95"
        >
          <div className="relative">
            <ShoppingBag className="h-6 w-6" />
            <span className="absolute -top-2 -right-2 bg-white text-red-600 text-xs font-bold h-5 w-5 rounded-full flex items-center justify-center border-2 border-red-600">
              {itemCount}
            </span>
          </div>
          <span className="font-bold">Ver sacola • R$ {total.toFixed(2)}</span>
        </button>
      )}

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm transition-opacity"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer */}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-zinc-950 z-[70] shadow-2xl transition-transform duration-300 transform ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-red-600" />
              <h2 className="text-xl font-bold">Minha Sacola</h2>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-900 rounded-full transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>

          {/* Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
                <div className="p-4 bg-zinc-100 dark:bg-zinc-900 rounded-full">
                  <ShoppingBag className="h-12 w-12 text-zinc-400" />
                </div>
                <p className="text-zinc-500 font-medium">Sua sacola está vazia</p>
                <button
                  onClick={() => setIsOpen(false)}
                  className="text-red-600 font-bold hover:underline"
                >
                  Continuar comprando
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.productId} className="flex gap-4">
                  <div className="relative h-20 w-20 rounded-lg overflow-hidden shrink-0 border dark:border-zinc-800">
                    <RemoteImage
                      src={item.image || "https://images.unsplash.com/photo-1574071318508-1cdbad80ad38?q=80&w=2070&auto=format&fit=crop"}
                      alt={item.name}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 truncate">
                      {item.name}
                    </h3>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400">
                      R$ {item.price.toFixed(2)}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center gap-3 bg-zinc-100 dark:bg-zinc-900 rounded-lg px-2 py-1">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-1 hover:text-red-600 transition-colors"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="font-bold min-w-[20px] text-center">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="p-1 hover:text-red-600 transition-colors"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-zinc-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {items.length > 0 && (
            <div className="p-6 border-t dark:border-zinc-800 space-y-4 bg-zinc-50/50 dark:bg-zinc-900/50">
              {/* Coupon Section */}
              {!appliedCoupon ? (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Ticket className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                      <input
                        type="text"
                        placeholder="Possui um cupom?"
                        className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-zinc-200 focus:ring-2 focus:ring-red-500 focus:outline-none dark:bg-zinc-800 dark:border-zinc-700"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                      />
                    </div>
                    <button
                      onClick={handleApplyCoupon}
                      disabled={isValidating || !couponCode}
                      className="bg-zinc-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-zinc-800 transition-colors disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
                    >
                      {isValidating ? "..." : "Aplicar"}
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-xs text-red-600 font-medium">{couponError}</p>
                  )}
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Ticket className="h-4 w-4 text-red-600" />
                    <div>
                      <p className="text-sm font-bold text-red-600">Cupom: {appliedCoupon.code}</p>
                      <p className="text-xs text-red-500">Desconto de {appliedCoupon.percentage}% aplicado</p>
                    </div>
                  </div>
                  <button
                    onClick={removeCoupon}
                    className="text-xs font-bold text-red-600 hover:underline"
                  >
                    Remover
                  </button>
                </div>
              )}

              {freeDeliveryThreshold && (
                <div className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-lg p-3">
                  {deliveryCost === 0 ? (
                    <div className="flex items-center gap-2 text-green-600">
                      <div className="h-2 w-2 rounded-full bg-green-600 animate-pulse" />
                      <span className="text-xs font-bold">Parabéns! Você ganhou entrega grátis.</span>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-zinc-500">Faltam <span className="font-bold text-zinc-900 dark:text-zinc-50">R$ {(freeDeliveryThreshold - (subtotal - discount)).toFixed(2)}</span> para entrega grátis</span>
                        <span className="font-bold text-red-600">{Math.round(((subtotal - discount) / freeDeliveryThreshold) * 100)}%</span>
                      </div>
                      <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-600 transition-all duration-500" 
                          style={{ width: `${Math.min(100, ((subtotal - discount) / freeDeliveryThreshold) * 100)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-zinc-500 text-sm">
                  <span>Subtotal</span>
                  <span>R$ {subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex items-center justify-between text-green-600 text-sm font-medium">
                    <span>Desconto</span>
                    <span>- R$ {discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-zinc-500 text-sm">
                  <span>Taxa de entrega</span>
                  <span className={deliveryCost === 0 ? "text-green-600 font-bold" : ""}>
                    {deliveryCost === 0 ? "Grátis" : `R$ ${deliveryCost.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-lg font-bold border-t dark:border-zinc-800 pt-2">
                  <span>Total</span>
                  <span className="text-red-600">R$ {total.toFixed(2)}</span>
                </div>
              </div>

              <button
                className="w-full bg-red-600 text-white py-4 rounded-xl font-bold text-lg hover:bg-red-700 transition-colors shadow-lg shadow-red-600/20"
              >
                Finalizar Pedido
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
