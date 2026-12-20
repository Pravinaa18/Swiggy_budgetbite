import { createContext, useCallback, useContext, useMemo } from 'react';
import {
  INITIAL_FOODS,
  INITIAL_RESTAURANTS,
  SEEDED_DEMO_ORDERS,
} from '../data/mockData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { AppContext } from './AppContext';

export const DataContext = createContext(null);

const INITIAL_REWARD_EVENTS = [
  {
    id: 'rew-1',
    title: 'Welcome Campus Bonus',
    points: 50,
    date: new Date().toISOString(),
  },
  {
    id: 'rew-2',
    title: 'Budget-Smart Order #BB-2026-1041',
    points: 25,
    date: new Date().toISOString(),
  },
];

export function DataProvider({ children }) {
  const { showToast, pushNotification, user } = useContext(AppContext);

  const [foods, setFoods] = useLocalStorage('foods', INITIAL_FOODS);
  const [restaurants, setRestaurants] = useLocalStorage('restaurants', INITIAL_RESTAURANTS);
  const [orders, setOrders] = useLocalStorage('orders', SEEDED_DEMO_ORDERS);
  const [favouriteFoods, setFavouriteFoods] = useLocalStorage('fav_foods', ['food-1', 'food-3', 'food-8']);
  const [favouriteRestaurants, setFavouriteRestaurants] = useLocalStorage('fav_restaurants', ['rest-1', 'rest-7']);
  const [rewardEvents, setRewardEvents] = useLocalStorage('reward_events', INITIAL_REWARD_EVENTS);

  const toggleFavouriteFood = useCallback(
    (foodId) => {
      setFavouriteFoods((prev) => {
        const exists = prev.includes(foodId);
        showToast(exists ? 'Removed from saved dishes' : 'Saved to favourites', 'info');
        return exists ? prev.filter((id) => id !== foodId) : [...prev, foodId];
      });
    },
    [setFavouriteFoods, showToast]
  );

  const toggleFavouriteRestaurant = useCallback(
    (restId) => {
      setFavouriteRestaurants((prev) => {
        const exists = prev.includes(restId);
        showToast(exists ? 'Removed restaurant from favourites' : 'Restaurant favourited', 'info');
        return exists ? prev.filter((id) => id !== restId) : [...prev, restId];
      });
    },
    [setFavouriteRestaurants, showToast]
  );

  const recordDemoOrder = useCallback(
    ({ items, breakdown, couponCode, address, budgetAtOrder, alternativeSavings = 0 }) => {
      const orderNumber = `BB-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
      const newOrder = {
        id: orderNumber,
        createdAt: new Date().toISOString(),
        isSampleSeed: false,
        userName: user?.name || 'Guest Student',
        address,
        items,
        breakdown,
        couponCode: couponCode || '',
        budgetAtOrder,
        alternativeSavings,
        status: 'Demo Confirmed',
      };

      setOrders((prev) => [newOrder, ...prev]);

      // Award reward points if order stayed within budget or saved with coupon
      const earnedPoints =
        (breakdown.finalTotal <= budgetAtOrder ? 25 : 10) + (breakdown.totalDiscount > 0 ? 10 : 0);
      setRewardEvents((prev) => [
        {
          id: `rew-${Date.now()}`,
          title: `Demo Order #${orderNumber} (${
            breakdown.finalTotal <= budgetAtOrder ? 'Under Budget Bonus' : 'Order Points'
          })`,
          points: earnedPoints,
          date: new Date().toISOString(),
        },
        ...prev,
      ]);

      pushNotification(
        `Demo Order #${orderNumber} Confirmed`,
        `Final amount ₹${breakdown.finalTotal}. Earned +${earnedPoints} reward points!`,
        'order'
      );

      if (breakdown.finalTotal <= budgetAtOrder) {
        pushNotification(
          'Beat Your Budget Achievement!',
          `Your order of ₹${breakdown.finalTotal} stayed within your ₹${budgetAtOrder} budget.`,
          'achievement'
        );
      }

      return newOrder;
    },
    [user?.name, setOrders, setRewardEvents, pushNotification]
  );

  // Admin CRUD for foods & restaurants
  const addFoodItem = useCallback(
    (food) => {
      const entry = {
        ...food,
        id: `food-${Date.now()}`,
        price: Number(food.price),
        rating: Number(food.rating || 4.5),
        deliveryMins: Number(food.deliveryMins || 20),
        calories: Number(food.calories || 350),
      };
      setFoods((prev) => [entry, ...prev]);
      showToast(`Added "${entry.name}" to sample menu.`, 'success');
    },
    [setFoods, showToast]
  );

  const updateFoodItem = useCallback(
    (id, updates) => {
      setFoods((prev) =>
        prev.map((f) =>
          f.id === id
            ? {
                ...f,
                ...updates,
                price: Number(updates.price ?? f.price),
                rating: Number(updates.rating ?? f.rating),
                deliveryMins: Number(updates.deliveryMins ?? f.deliveryMins),
              }
            : f
        )
      );
      showToast('Menu item updated.', 'success');
    },
    [setFoods, showToast]
  );

  const deleteFoodItem = useCallback(
    (id) => {
      setFoods((prev) => prev.filter((f) => f.id !== id));
      showToast('Menu item deleted.', 'info');
    },
    [setFoods, showToast]
  );

  const addRestaurant = useCallback(
    (rest) => {
      const entry = {
        ...rest,
        id: `rest-${Date.now()}`,
        rating: Number(rest.rating || 4.5),
        avgDeliveryMins: Number(rest.avgDeliveryMins || 20),
      };
      setRestaurants((prev) => [entry, ...prev]);
      showToast(`Added restaurant "${entry.name}".`, 'success');
    },
    [setRestaurants, showToast]
  );

  const deleteRestaurant = useCallback(
    (id) => {
      setRestaurants((prev) => prev.filter((r) => r.id !== id));
      showToast('Restaurant removed from demo list.', 'info');
    },
    [setRestaurants, showToast]
  );

  const resetDemoDataset = useCallback(() => {
    setFoods(INITIAL_FOODS);
    setRestaurants(INITIAL_RESTAURANTS);
    setOrders(SEEDED_DEMO_ORDERS);
    showToast('Sample dataset restored to defaults.', 'info');
  }, [setFoods, setRestaurants, setOrders, showToast]);

  const totalRewardPoints = useMemo(
    () => rewardEvents.reduce((sum, ev) => sum + Number(ev.points || 0), 0),
    [rewardEvents]
  );

  const categories = useMemo(() => {
    const set = new Set(foods.map((f) => f.category));
    return ['All', ...Array.from(set)];
  }, [foods]);

  const cuisines = useMemo(() => {
    const set = new Set(foods.map((f) => f.cuisine));
    return ['All', ...Array.from(set)];
  }, [foods]);

  return (
    <DataContext.Provider
      value={{
        foods,
        restaurants,
        orders,
        favouriteFoods,
        favouriteRestaurants,
        rewardEvents,
        totalRewardPoints,
        categories,
        cuisines,
        toggleFavouriteFood,
        toggleFavouriteRestaurant,
        recordDemoOrder,
        addFoodItem,
        updateFoodItem,
        deleteFoodItem,
        addRestaurant,
        deleteRestaurant,
        resetDemoDataset,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}
