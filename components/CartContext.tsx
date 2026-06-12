"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { syncCart, getCart } from "@/app/actions/cart";
import { getRestaurantDeliveryInfo } from "@/app/actions/restaurant";

export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string | null;
  quantity: number;
  restaurantId: string;
}

interface CartContextType {
  items: CartItem[];
  addItem: (product: any, restaurantId: string) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  applyCoupon: (coupon: any) => void;
  removeCoupon: () => void;
  total: number;
  subtotal: number;
  discount: number;
  deliveryCost: number;
  freeDeliveryThreshold: number | null;
  itemCount: number;
  restaurantId: string | null;
  appliedCoupon: any | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<any | null>(null);
  const [deliveryFee, setDeliveryFee] = useState<number>(0);
  const [freeDeliveryThreshold, setFreeDeliveryThreshold] = useState<number | null>(null);
  const { user } = useAuth();
  const [isInitialLoad, setIsInitialLoad] = useState(true);

  // Load cart on mount (from DB if user exists, else localStorage)
  useEffect(() => {
    async function loadCart() {
      if (user) {
        const dbCart = await getCart(user.id);
        if (dbCart) {
          setItems(dbCart.items as any);
          setRestaurantId(dbCart.restaurantId);
          setIsInitialLoad(false);
          return;
        }
      }

      const storedCart = localStorage.getItem("primer_cart");
      if (storedCart) {
        try {
          const { items: storedItems, restaurantId: storedRestaurantId, appliedCoupon: storedCoupon } = JSON.parse(storedCart);
          setItems(storedItems || []);
          setRestaurantId(storedRestaurantId || null);
          setAppliedCoupon(storedCoupon || null);
        } catch (e) {
          console.error("Failed to parse stored cart", e);
        }
      }
      setIsInitialLoad(false);
    }

    loadCart();
  }, [user]);

  // Save cart to localStorage and sync with DB on change
  useEffect(() => {
    if (isInitialLoad) return;

    localStorage.setItem("primer_cart", JSON.stringify({ items, restaurantId, appliedCoupon }));

    if (user) {
      syncCart(user.id, restaurantId, items);
    }
  }, [items, restaurantId, user, isInitialLoad, appliedCoupon]);

  // Fetch restaurant delivery info
  useEffect(() => {
    async function loadDeliveryInfo() {
      if (restaurantId) {
        const info = await getRestaurantDeliveryInfo(restaurantId);
        if (info) {
          setDeliveryFee(info.deliveryFee);
          setFreeDeliveryThreshold(info.freeDeliveryThreshold);
        }
      } else {
        setDeliveryFee(0);
        setFreeDeliveryThreshold(null);
      }
    }
    loadDeliveryInfo();
  }, [restaurantId]);

  const addItem = (product: any, resId: string) => {
    if (restaurantId && restaurantId !== resId) {
      if (confirm("Seu carrinho contém itens de outro restaurante. Deseja limpar o carrinho e adicionar este item?")) {
        setItems([{
          id: Math.random().toString(36).substr(2, 9),
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          quantity: 1,
          restaurantId: resId
        }]);
        setRestaurantId(resId);
        setAppliedCoupon(null);
      }
      return;
    }

    setRestaurantId(resId);
    setItems((currentItems) => {
      const existingItem = currentItems.find((item) => item.productId === product.id);
      if (existingItem) {
        return currentItems.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...currentItems,
        {
          id: Math.random().toString(36).substr(2, 9),
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          quantity: 1,
          restaurantId: resId
        },
      ];
    });
  };

  const removeItem = (productId: string) => {
    setItems((currentItems) => {
      const newItems = currentItems.filter((item) => item.productId !== productId);
      if (newItems.length === 0) {
        setRestaurantId(null);
      }
      return newItems;
    });
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId);
      return;
    }
    setItems((currentItems) =>
      currentItems.map((item) =>
        item.productId === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setRestaurantId(null);
    setAppliedCoupon(null);
  };

  const applyCoupon = (coupon: any) => {
    setAppliedCoupon(coupon);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const subtotal = items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  
  let discount = 0;
  if (appliedCoupon) {
    if (!appliedCoupon.categoryId && !appliedCoupon.productId) {
      // Store-wide discount
      discount = subtotal * (appliedCoupon.percentage / 100);
    } else {
      // Product specific discount from the coupon
      const applicableItems = items.filter(item => appliedCoupon.productId === item.productId);
      const applicableSubtotal = applicableItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
      discount = applicableSubtotal * (appliedCoupon.percentage / 100);
    }
  }

  const isFreeDelivery = freeDeliveryThreshold !== null && (subtotal - discount) >= freeDeliveryThreshold;
  const deliveryCost = isFreeDelivery ? 0 : deliveryFee;

  const total = subtotal - discount + deliveryCost;
  const itemCount = items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        applyCoupon,
        removeCoupon,
        total,
        subtotal,
        discount,
        deliveryCost,
        freeDeliveryThreshold,
        itemCount,
        restaurantId,
        appliedCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
