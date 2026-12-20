import { useContext, useState } from 'react';
import {
  AlertTriangle,
  Edit3,
  Plus,
  RotateCcw,
  ShieldCheck,
  Store,
  Trash2,
  Users,
  Utensils,
} from 'lucide-react';
import { ConfirmModal } from '../components/ConfirmModal';
import { StatCard } from '../components/StatCard';
import { AppContext } from '../context/AppContext';
import { DataContext } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { authService } from '../services/authService';
import { formatDateShort, formatINR } from '../utils/formatters';

export function AdminPage() {
  const { isAdmin, switchDemoRole } = useContext(AppContext);
  const {
    foods,
    restaurants,
    orders,
    addFoodItem,
    updateFoodItem,
    deleteFoodItem,
    addRestaurant,
    deleteRestaurant,
    resetDemoDataset,
  } = useContext(DataContext);
  const { t } = useTranslation();

  const [tab, setTab] = useState('foods');
  const [editingFoodId, setEditingFoodId] = useState(null);
  const [editPrice, setEditPrice] = useState(0);
  const [editCategory, setEditCategory] = useState('South Indian');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [newFood, setNewFood] = useState({
    name: '',
    restaurant: restaurants[0]?.name || 'Madras Campus Kitchen',
    cuisine: 'South Indian',
    category: 'South Indian',
    price: 75,
    isVeg: true,
    deliveryMins: 20,
    rating: 4.6,
    calories: 380,
    tag: 'NEW DEMO ITEM',
    mealTypes: ['lunch', 'dinner'],
    description: 'Sample dish added via Demo Admin Dashboard.',
    image: '',
  });

  const [newRest, setNewRest] = useState({
    name: '',
    cuisine: 'South Indian',
    area: 'Campus Food Court',
    rating: 4.5,
    avgDeliveryMins: 20,
    isVegOnly: true,
  });

  const demoUsers = authService.getUsers();
  const totalRevenue = orders.reduce((s, o) => s + Number(o.breakdown?.finalTotal || 0), 0);
  const totalSavings = orders.reduce(
    (s, o) => s + Number(o.breakdown?.discount || 0) + Number(o.alternativeSavings || 0),
    0
  );

  if (!isAdmin) {
    return (
      <div className="container section-block">
        <div className="card card-pad" style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
          <span className="stat-icon orange" style={{ margin: '0 auto 12px', width: 52, height: 52 }}>
            <ShieldCheck size={26} />
          </span>
          <h1 style={{ fontSize: '1.55rem', marginBottom: 8 }}>Demo Admin Access Required</h1>
          <p style={{ color: 'var(--bb-text-muted)', fontSize: '0.92rem', marginBottom: 18 }}>
            The Admin Dashboard is separated for the Demo Admin role (`admin@budgetbite.demo`).
            This role switch is a local demonstration control and not production security.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => switchDemoRole('admin')}
          >
            <ShieldCheck size={17} /> Enter Demo Admin Role
          </button>
        </div>
      </div>
    );
  }

  const handleAddFood = (e) => {
    e.preventDefault();
    if (!newFood.name.trim()) return;
    const restObj = restaurants.find((r) => r.name === newFood.restaurant);
    addFoodItem({
      ...newFood,
      restaurantId: restObj?.id || 'rest-custom',
    });
    setNewFood((prev) => ({ ...prev, name: '', price: 75 }));
  };

  const handleAddRestaurant = (e) => {
    e.preventDefault();
    if (!newRest.name.trim()) return;
    addRestaurant(newRest);
    setNewRest({
      name: '',
      cuisine: 'South Indian',
      area: 'Campus Food Court',
      rating: 4.5,
      avgDeliveryMins: 20,
      isVegOnly: true,
    });
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">CATALOG &amp; OPERATIONS SIMULATION</span>
          <h1>{t('admin.title')}</h1>
          <p>{t('admin.subtitle')}</p>
        </div>
      </section>

      <div className="container section-block">
        <div
          className="alert-banner alert-warning"
          style={{ marginBottom: 22, justifyContent: 'space-between', flexWrap: 'wrap', alignItems: 'center' }}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <AlertTriangle size={18} style={{ flexShrink: 0 }} />
            <span>{t('admin.demoRoleBanner')}</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-outline btn-sm" onClick={resetDemoDataset}>
              <RotateCcw size={14} /> Reset Sample Data
            </button>
            <button
              type="button"
              className="btn btn-forest btn-sm"
              onClick={() => switchDemoRole('student')}
            >
              Switch to Student Role
            </button>
          </div>
        </div>

        {/* Overview KPIs */}
        <div className="grid-4" style={{ marginBottom: 24 }}>
          <StatCard title="Demo Users" value={demoUsers.length} subtitle="Stored in LocalStorage" icon={Users} />
          <StatCard title="Menu Items" value={foods.length} subtitle={`${restaurants.length} restaurants`} icon={Utensils} variant="orange" />
          <StatCard title="Demo Orders" value={orders.length} subtitle={`Total: ${formatINR(totalRevenue)}`} icon={Store} variant="forest" />
          <StatCard title="Student Savings" value={formatINR(totalSavings)} subtitle="Coupons + swaps" icon={ShieldCheck} variant="green" />
        </div>

        <div className="chip-row" style={{ marginBottom: 20 }}>
          {[
            { id: 'foods', label: `Food Items (${foods.length})` },
            { id: 'restaurants', label: `Restaurants (${restaurants.length})` },
            { id: 'orders', label: `Demo Orders (${orders.length})` },
            { id: 'users', label: `Demo Users (${demoUsers.length})` },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip-btn ${tab === item.id ? 'active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        {tab === 'foods' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <form onSubmit={handleAddFood} className="card card-pad">
              <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Add New Sample Food Item</h2>
              <div className="grid-4" style={{ marginBottom: 12 }}>
                <label className="field-group">
                  <span className="field-label">Dish Name</span>
                  <input
                    className="input"
                    required
                    placeholder="e.g. Curd Vada (2 pcs)"
                    value={newFood.name}
                    onChange={(e) => setNewFood({ ...newFood, name: e.target.value })}
                  />
                </label>
                <label className="field-group">
                  <span className="field-label">Restaurant</span>
                  <select
                    className="select"
                    value={newFood.restaurant}
                    onChange={(e) => setNewFood({ ...newFood, restaurant: e.target.value })}
                  >
                    {restaurants.map((r) => (
                      <option key={r.id} value={r.name}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field-group">
                  <span className="field-label">Category</span>
                  <select
                    className="select"
                    value={newFood.category}
                    onChange={(e) => setNewFood({ ...newFood, category: e.target.value, cuisine: e.target.value })}
                  >
                    {['South Indian', 'North Indian', 'Chinese', 'Snacks', 'Healthy', 'Beverages', 'Fast Food'].map(
                      (c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      )
                    )}
                  </select>
                </label>
                <label className="field-group">
                  <span className="field-label">Sample Price (₹)</span>
                  <input
                    type="number"
                    className="input"
                    required
                    value={newFood.price}
                    onChange={(e) => setNewFood({ ...newFood, price: Number(e.target.value) })}
                  />
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.88rem' }}>
                  <input
                    type="checkbox"
                    checked={newFood.isVeg}
                    onChange={(e) => setNewFood({ ...newFood, isVeg: e.target.checked })}
                  />
                  Vegetarian Dish
                </label>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Plus size={15} /> Add Dish
                </button>
              </div>
            </form>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Dish</th>
                    <th>Restaurant</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {foods.map((food) => {
                    const isEditing = editingFoodId === food.id;
                    return (
                      <tr key={food.id}>
                        <td>
                          <strong>{food.name}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--bb-text-muted)' }}>
                            {food.isVeg ? 'Veg' : 'Non-Veg'} · ★ {food.rating}
                          </div>
                        </td>
                        <td>{food.restaurant}</td>
                        <td>
                          {isEditing ? (
                            <select
                              className="select"
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                            >
                              {['South Indian', 'North Indian', 'Chinese', 'Snacks', 'Healthy', 'Beverages', 'Fast Food'].map(
                                (c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                )
                              )}
                            </select>
                          ) : (
                            food.category
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <input
                              type="number"
                              className="input"
                              style={{ width: 90 }}
                              value={editPrice}
                              onChange={(e) => setEditPrice(Number(e.target.value))}
                            />
                          ) : (
                            <strong>{formatINR(food.price)}</strong>
                          )}
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 6 }}>
                            {isEditing ? (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-forest btn-sm"
                                  onClick={() => {
                                    updateFoodItem(food.id, { price: editPrice, category: editCategory });
                                    setEditingFoodId(null);
                                  }}
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  onClick={() => setEditingFoodId(null)}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  className="btn btn-outline btn-sm"
                                  onClick={() => {
                                    setEditingFoodId(food.id);
                                    setEditPrice(food.price);
                                    setEditCategory(food.category);
                                  }}
                                >
                                  <Edit3 size={13} /> Edit
                                </button>
                                <button
                                  type="button"
                                  className="btn btn-danger btn-sm"
                                  onClick={() =>
                                    setConfirmDelete({ type: 'food', id: food.id, name: food.name })
                                  }
                                >
                                  <Trash2 size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'restaurants' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <form onSubmit={handleAddRestaurant} className="card card-pad">
              <h2 style={{ fontSize: '1.15rem', marginBottom: 14 }}>Add Sample Restaurant</h2>
              <div className="grid-3" style={{ marginBottom: 12 }}>
                <input
                  className="input"
                  required
                  placeholder="Restaurant Name"
                  value={newRest.name}
                  onChange={(e) => setNewRest({ ...newRest, name: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Cuisine"
                  value={newRest.cuisine}
                  onChange={(e) => setNewRest({ ...newRest, cuisine: e.target.value })}
                />
                <input
                  className="input"
                  placeholder="Campus Area"
                  value={newRest.area}
                  onChange={(e) => setNewRest({ ...newRest, area: e.target.value })}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                <Plus size={14} /> Add Restaurant
              </button>
            </form>

            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Cuisine</th>
                    <th>Area</th>
                    <th>Rating</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {restaurants.map((r) => (
                    <tr key={r.id}>
                      <td><strong>{r.name}</strong></td>
                      <td>{r.cuisine}</td>
                      <td>{r.area}</td>
                      <td>★ {r.rating}</td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() =>
                            setConfirmDelete({ type: 'rest', id: r.id, name: r.name })
                          }
                        >
                          <Trash2 size={13} /> Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>User</th>
                  <th>Items</th>
                  <th>Final Payable</th>
                  <th>Savings</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><strong>{o.id}</strong></td>
                    <td>{o.userName}</td>
                    <td>{o.items.map((i) => `${i.name}×${i.quantity}`).join(', ')}</td>
                    <td><strong>{formatINR(o.breakdown?.finalTotal)}</strong></td>
                    <td>{formatINR((o.breakdown?.discount || 0) + (o.alternativeSavings || 0))}</td>
                    <td>{formatDateShort(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'users' && (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Campus</th>
                  <th>Default Budget</th>
                </tr>
              </thead>
              <tbody>
                {demoUsers.map((u) => (
                  <tr key={u.id}>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.email}</td>
                    <td><span className="pill pill-forest">{u.role}</span></td>
                    <td>{u.campus}</td>
                    <td>{formatINR(u.defaultBudget)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmModal
        open={Boolean(confirmDelete)}
        title={`Delete "${confirmDelete?.name}"?`}
        message="This removes the item from your local demo dataset. You can restore defaults anytime via Reset Sample Data."
        confirmLabel="Delete"
        onConfirm={() => {
          if (confirmDelete?.type === 'food') deleteFoodItem(confirmDelete.id);
          if (confirmDelete?.type === 'rest') deleteRestaurant(confirmDelete.id);
          setConfirmDelete(null);
        }}
        onCancel={() => setConfirmDelete(null)}
      />
    </div>
  );
}
