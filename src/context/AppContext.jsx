import { createContext, useCallback, useEffect, useState } from 'react';
import { DEFAULT_SAVED_ADDRESSES } from '../data/mockData';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { authService } from '../services/authService';

export const AppContext = createContext(null);

const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Welcome to BudgetBite Demo',
    message: 'Set your daily food budget and explore transparent checkout breakdowns.',
    type: 'info',
    read: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'notif-2',
    title: 'Coupon Available: CAMPUS20',
    message: 'Save flat ₹20 on demo orders of ₹120 or more.',
    type: 'coupon',
    read: false,
    createdAt: new Date().toISOString(),
  },
];

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => authService.getCurrentUser());
  const [language, setLanguage] = useLocalStorage('language', 'en');
  const [budget, setBudget] = useLocalStorage('daily_budget', 150);
  const [addresses, setAddresses] = useLocalStorage('addresses', DEFAULT_SAVED_ADDRESSES);
  const [notifications, setNotifications] = useLocalStorage('notifications', INITIAL_NOTIFICATIONS);
  const [toasts, setToasts] = useState([]);
  const [assistantOpen, setAssistantOpen] = useState(false);

  // Sync user's preferred language on login
  useEffect(() => {
    if (user?.preferredLanguage) {
      setLanguage(user.preferredLanguage);
    }
  }, [user?.id, user?.preferredLanguage, setLanguage]);

  const showToast = useCallback((message, type = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushNotification = useCallback(
    (title, message, type = 'info') => {
      const entry = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        title,
        message,
        type,
        read: false,
        createdAt: new Date().toISOString(),
      };
      setNotifications((prev) => [entry, ...prev].slice(0, 20));
    },
    [setNotifications]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, [setNotifications]);

  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, [setNotifications]);

  const loginUser = useCallback(
    (email, password) => {
      const res = authService.login(email, password);
      if (res.ok) {
        setUser(res.user);
        if (res.user.defaultBudget) setBudget(res.user.defaultBudget);
        showToast(`Signed in as ${res.user.name}`, 'success');
      }
      return res;
    },
    [setBudget, showToast]
  );

  const registerUser = useCallback(
    (payload) => {
      const res = authService.register(payload);
      if (res.ok) {
        setUser(res.user);
        setBudget(res.user.defaultBudget);
        showToast(`Welcome ${res.user.name}! Demo account created.`, 'success');
      }
      return res;
    },
    [setBudget, showToast]
  );

  const updateUserProfile = useCallback(
    (fields) => {
      const updated = authService.updateProfile(fields);
      if (updated) {
        setUser(updated);
        if (fields.defaultBudget) setBudget(Number(fields.defaultBudget));
        if (fields.preferredLanguage) setLanguage(fields.preferredLanguage);
        showToast('Profile preferences saved.', 'success');
      }
      return updated;
    },
    [setBudget, setLanguage, showToast]
  );

  const switchDemoRole = useCallback(
    (role) => {
      const target = authService.switchToDemoRole(role);
      setUser(target);
      showToast(`Switched to demo ${role} profile: ${target?.name}`, 'info');
      return target;
    },
    [showToast]
  );

  const logoutUser = useCallback(() => {
    authService.logout();
    setUser(null);
    showToast('Signed out. Browsing in Guest Mode.', 'info');
  }, [showToast]);

  const addAddress = useCallback(
    (addr) => {
      const entry = {
        id: `addr-${Date.now()}`,
        label: addr.label,
        detail: addr.detail,
        tag: addr.tag || 'Campus',
      };
      setAddresses((prev) => [...prev, entry]);
      showToast('Demo address added.', 'success');
    },
    [setAddresses, showToast]
  );

  const removeAddress = useCallback(
    (id) => {
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast('Address removed.', 'info');
    },
    [setAddresses, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        user,
        isAdmin: user?.role === 'admin',
        language,
        setLanguage,
        budget,
        setBudget,
        addresses,
        addAddress,
        removeAddress,
        notifications,
        pushNotification,
        markAllNotificationsRead,
        clearNotifications,
        toasts,
        showToast,
        dismissToast,
        assistantOpen,
        setAssistantOpen,
        loginUser,
        registerUser,
        updateUserProfile,
        switchDemoRole,
        logoutUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
