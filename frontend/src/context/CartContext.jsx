import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('farmdirect_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('farmdirect_cart', JSON.stringify(items));
  }, [items]);

  const addToCart = (product, quantity = 1) => {
    setItems(prev => {
      const existingIdx = prev.findIndex(item => item.product.id === product.id);
      if (existingIdx > -1) {
        const updated = [...prev];
        const newQty = updated[existingIdx].quantity + quantity;
        updated[existingIdx].quantity = newQty;
        return updated;
      } else {
        return [...prev, { product, quantity }];
      }
    });
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems(prev =>
      prev.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const removeFromCart = (productId) => {
    setItems(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const cartCount = items.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = items.reduce((acc, item) => {
    let price = item.product.expected_price;
    if (item.product.bulk_discount_pct > 0 && item.quantity >= item.product.bulk_min_quantity) {
      price = price * (1 - (item.product.bulk_discount_pct / 100));
    }
    return acc + price * item.quantity;
  }, 0);

  const traditionalTotal = items.reduce((acc, item) => {
    return acc + (item.product.traditional_market_price || item.product.expected_price * 1.5) * item.quantity;
  }, 0);

  const estimatedSavings = Math.max(0, traditionalTotal - subtotal);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        subtotal: Number(subtotal.toFixed(2)),
        traditionalTotal: Number(traditionalTotal.toFixed(2)),
        estimatedSavings: Number(estimatedSavings.toFixed(2))
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
