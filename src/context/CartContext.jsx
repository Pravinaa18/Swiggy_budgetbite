import { createContext, useCallback, useContext, useMemo } from 'react';
import { DEFAULT_FEE_RULES, DEMO_COUPONS } from '../data/mockData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { calculateTrueCost } from '../services/costCalculator';
import { AppContext } from './AppContext';

export const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { budget, showToast } = useContext(AppContext);
  const [cart, setCart] = useLocalStorage('cart', []);
  const [feeRules, setFeeRules] = useLocalStorage('fee_rules', DEFAULT_FEE_RULES);
  const [couponCode, setCouponCode] = useLocalStorage('coupon_code', '');
  const [trackedSwapSavings, setTrackedSwapSavings] = useLocalStorage('swap_savings', 0);

  const addToCart = useCallback(
    (food, quantity = 1) => {
      setCart((prev) => {
        const existing = prev.find((item) => item.id === food.id);
        if (existing) {
          return prev.map((item) =>
            item.id === food.id ? { ...item, quantity: item.quantity + quantity } : item
          );
        }
        return [...prev, { ...food, quantity }];
      });
      showToast(`Added ${food.name} to cart`, 'success');
    },
    [setCart, showToast]
  );

  const addMultipleToCart = useCallback(
    (itemsList, label = 'Combo') => {
      setCart((prev) => {
        const next = [...prev];
        itemsList.forEach((incoming) => {
          const qty = incoming.quantity || 1;
          const idx = next.findIndex((i) => i.id === incoming.id);
          if (idx >= 0) {
            next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
          } else {
            next.push({ ...incoming, quantity: qty });
          }
        });
        return next;
      });
      showToast(`${label} added to your cart!`, 'success');
    },
    [setCart, showToast]
  );

  const replaceCartItem = useCallback(
    (oldFoodId, newFood, savingsPerUnit = 0) => {
      setCart((prev) => {
        const target = prev.find((i) => i.id === oldFoodId);
        const qty = target?.quantity || 1;
        setTrackedSwapSavings((s) => s + savingsPerUnit * qty);
        const withoutOld = prev.filter((i) => i.id !== oldFoodId);
        const existingNew = withoutOld.find((i) => i.id === newFood.id);
        if (existingNew) {
          return withoutOld.map((i) =>
            i.id === newFood.id ? { ...i, quantity: i.quantity + qty } : i
          );
        }
        return [...withoutOld, { ...newFood, quantity: qty }];
      });
      showToast(`Swapped to ${newFood.name} (saved ₹${savingsPerUnit}/item)!`, 'success');
    },
    [setCart, setTrackedSwapSavings, showToast]
  );

  const updateQuantity = useCallback(
    (foodId, delta) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.id === foodId ? { ...item, quantity: item.quantity + delta } : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    [setCart]
  );

  const removeFromCart = useCallback(
    (foodId) => {
      setCart((prev) => prev.filter((item) => item.id !== foodId));
      showToast('Item removed from cart', 'info');
    },
    [setCart, showToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setCouponCode('');
    setTrackedSwapSavings(0);
  }, [setCart, setCouponCode, setTrackedSwapSavings]);

  const resetFeeRules = useCallback(() => {
    setFeeRules(DEFAULT_FEE_RULES);
    showToast('Sample fee rules reset to defaults.', 'info');
  }, [setFeeRules, showToast]);

  const costSummary = useMemo(
    () =>
      calculateTrueCost({
        items: cart,
        feeRules,
        couponCode,
        coupons: DEMO_COUPONS,
        budget,
      }),
    [cart, feeRules, couponCode, budget]
  );

  return (
    <CartContext.Provider
      value={{
        cart,
        feeRules,
        setFeeRules,
        resetFeeRules,
        couponCode,
        setCouponCode,
        trackedSwapSavings,
        costSummary,
        addToCart,
        addMultipleToCart,
        replaceCartItem,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
