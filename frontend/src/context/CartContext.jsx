import { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('ffc_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  useEffect(() => {
    localStorage.setItem('ffc_cart', JSON.stringify(items));
  }, [items]);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type, id: Date.now() });
    setTimeout(() => {
      setToastMessage((prev) => (prev && prev.id === toastMessage?.id ? null : prev));
    }, 3000);
  };

  const addToCart = (vegetable, quantity = 1) => {
    if (!vegetable || vegetable.stock <= 0) {
      showToast('This item is currently out of stock', 'error');
      return;
    }

    const existing = items.find((item) => item.vegetable._id === vegetable._id);
    const existingQty = existing ? existing.quantity : 0;
    const newQty = existingQty + quantity;

    if (newQty > vegetable.stock) {
      showToast(`Only ${vegetable.stock} ${vegetable.unit} available`, 'error');
      return;
    }

    setItems((prevItems) => {
      const existingIndex = prevItems.findIndex((item) => item.vegetable._id === vegetable._id);
      if (existingIndex > -1) {
        return prevItems.map((item, idx) =>
          idx === existingIndex ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prevItems, { vegetable, quantity }];
    });

    showToast(`Added ${quantity} ${vegetable.unit} ${vegetable.name} to cart!`, 'success');
  };

  const updateQuantity = (vegetableId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(vegetableId);
      return;
    }

    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.vegetable._id === vegetableId) {
          if (newQuantity > item.vegetable.stock) {
            showToast(`Max stock is ${item.vegetable.stock}`, 'error');
            return item;
          }
          return { ...item, quantity: newQuantity };
        }
        return item;
      })
    );
  };

  const removeFromCart = (vegetableId) => {
    setItems((prevItems) => prevItems.filter((item) => item.vegetable._id !== vegetableId));
    showToast('Item removed from cart', 'info');
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => {
    const price = item.vegetable.price !== undefined ? Number(item.vegetable.price) : 40;
    return sum + (price * item.quantity);
  }, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalCount,
        subtotal,
        isCartOpen,
        setIsCartOpen,
        toastMessage,
        setToastMessage,
        showToast
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
