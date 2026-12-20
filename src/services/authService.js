import { INITIAL_DEMO_USERS } from '../data/mockData';
import { storageService } from './storageService';

const USERS_KEY = 'demo_users';
const SESSION_KEY = 'current_user';

export const authService = {
  getUsers() {
    const saved = storageService.get(USERS_KEY, null);
    if (!saved || !Array.isArray(saved) || saved.length === 0) {
      storageService.set(USERS_KEY, INITIAL_DEMO_USERS);
      return INITIAL_DEMO_USERS;
    }
    return saved;
  },

  getCurrentUser() {
    return storageService.get(SESSION_KEY, null);
  },

  login(email, password) {
    const users = this.getUsers();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const found = users.find(
      (u) => u.email.toLowerCase() === cleanEmail && u.password === String(password || '')
    );
    if (!found) {
      return { ok: false, error: 'Invalid demo email or password.' };
    }
    const safeUser = { ...found };
    storageService.set(SESSION_KEY, safeUser);
    return { ok: true, user: safeUser };
  },

  register({ name, email, password, campus, defaultBudget }) {
    const users = this.getUsers();
    const cleanEmail = String(email || '').trim().toLowerCase();
    if (!name || !cleanEmail || !password) {
      return { ok: false, error: 'Name, email, and password are required.' };
    }
    if (users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'A demo account with this email already exists.' };
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      password,
      role: 'student',
      campus: campus?.trim() || 'Main Campus Hostel',
      defaultBudget: Number(defaultBudget) || 150,
      dietaryPref: 'all',
      preferredCategories: ['South Indian', 'Snacks'],
      preferredLanguage: 'en',
    };

    const updated = [...users, newUser];
    storageService.set(USERS_KEY, updated);
    storageService.set(SESSION_KEY, newUser);
    return { ok: true, user: newUser };
  },

  updateProfile(updatedFields) {
    const current = this.getCurrentUser();
    if (!current) return null;
    const merged = { ...current, ...updatedFields };
    const users = this.getUsers().map((u) => (u.id === current.id ? merged : u));
    storageService.set(USERS_KEY, users);
    storageService.set(SESSION_KEY, merged);
    return merged;
  },

  switchToDemoRole(role = 'student') {
    const users = this.getUsers();
    const target = users.find((u) => u.role === role) || users[0];
    if (target) {
      storageService.set(SESSION_KEY, target);
    }
    return target;
  },

  logout() {
    storageService.remove(SESSION_KEY);
  },
};
