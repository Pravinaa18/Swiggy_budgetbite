import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Receipt, RefreshCw } from 'lucide-react';
import { BudgetChallengeWidget } from '../components/BudgetChallengeWidget';
import { CartContext } from '../context/CartContext';
import { DataContext } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { formatDateShort, formatINR } from '../utils/formatters';

export function OrdersPage() {
  const { orders, foods } = useContext(DataContext);
  const { addMultipleToCart } = useContext(CartContext);
  const { t } = useTranslation();

  const handleReorder = (ord) => {
    const itemsToLoad = ord.items.map((item) => {
      const latest = foods.find((f) => f.id === item.id);
      return latest ? { ...latest, quantity: item.quantity } : item;
    });
    addMultipleToCart(itemsToLoad, `Reorder #${ord.id}`);
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">ORDER LOG &amp; REORDERING</span>
          <h1>{t('nav.orders')}</h1>
          <p>Review your saved demo orders, full fee breakdowns, and Beat Your Budget compliance.</p>
        </div>
      </section>

      <div className="container section-block">
        <div style={{ marginBottom: 24 }}>
          <BudgetChallengeWidget />
        </div>

        {orders.length === 0 ? (
          <div className="empty-state">
            <Receipt size={38} />
            <h2>No demo orders yet</h2>
            <p>Add meals to your cart and place a simulated demo order to see your history here.</p>
            <Link to="/discover" className="btn btn-primary">
              Browse Meals
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orders.map((ord) => {
              const within = ord.breakdown?.finalTotal <= (ord.budgetAtOrder || 150);
              return (
                <article key={ord.id} className="card card-pad">
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      flexWrap: 'wrap',
                      gap: 12,
                      paddingBottom: 12,
                      borderBottom: '1px solid var(--bb-border)',
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: '1.08rem' }}>Order #{ord.id}</strong>
                        <span className={`pill ${within ? 'pill-success' : 'pill-warning'}`}>
                          {within ? 'Within Budget' : 'Over Budget'}
                        </span>
                        <span className="pill pill-forest">
                          {ord.isSampleSeed ? 'Sample Seed Order' : ord.status}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--bb-text-muted)', marginTop: 4 }}>
                        {formatDateShort(ord.createdAt)} · Drop: {ord.address?.label || 'Campus Drop'}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <strong style={{ fontSize: '1.3rem', fontFamily: 'var(--font-display)' }}>
                        {formatINR(ord.breakdown?.finalTotal)}
                      </strong>
                      <div style={{ fontSize: '0.76rem', color: 'var(--bb-success)' }}>
                        Discounts + Swaps: {formatINR((ord.breakdown?.discount || 0) + (ord.alternativeSavings || 0))}
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: 12,
                      paddingTop: 12,
                    }}
                  >
                    <div style={{ fontSize: '0.88rem' }}>
                      {ord.items.map((i) => `${i.name} × ${i.quantity}`).join(' · ')}
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => handleReorder(ord)}
                    >
                      <RefreshCw size={14} /> Reorder Items
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
