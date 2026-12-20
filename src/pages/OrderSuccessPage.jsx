import { useContext } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Receipt } from 'lucide-react';
import { DataContext } from '../context/DataContext';
import { formatDateShort, formatINR } from '../utils/formatters';

export function OrderSuccessPage() {
  const { orderId } = useParams();
  const location = useLocation();
  const { orders } = useContext(DataContext);

  const order = location.state?.order || orders.find((o) => o.id === orderId);

  if (!order) {
    return (
      <div className="container section-block">
        <div className="empty-state">
          <Receipt size={38} />
          <h2>Demo order #{orderId} not found</h2>
          <p>Check your recent demo orders or explore affordable meals.</p>
          <Link to="/orders" className="btn btn-primary">
            View My Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container section-block">
      <div className="card card-pad" style={{ maxWidth: 680, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <span
            className="stat-icon green"
            style={{ width: 64, height: 64, margin: '0 auto 14px', borderRadius: '50%' }}
          >
            <CheckCircle2 size={34} />
          </span>
          <span className="pill pill-success" style={{ marginBottom: 8 }}>
            Demo Order Recorded in LocalStorage
          </span>
          <h1 style={{ fontSize: '1.85rem', marginBottom: 6 }}>Order #{order.id} Confirmed!</h1>
          <p style={{ color: 'var(--bb-text-muted)', fontSize: '0.92rem' }}>
            Placed on {formatDateShort(order.createdAt)} · Simulated delivery to{' '}
            <strong>{order.address?.label}</strong>. No real payment or food delivery is triggered.
          </p>
        </div>

        <div
          style={{
            background: 'var(--bb-bg)',
            border: '1px solid var(--bb-border)',
            borderRadius: 'var(--radius-md)',
            padding: 16,
            marginBottom: 20,
          }}
        >
          <h3 style={{ fontSize: '1rem', marginBottom: 10 }}>Order Summary</h3>
          {order.items.map((item) => (
            <div key={item.id} className="cost-row">
              <span>
                {item.name} × {item.quantity}
              </span>
              <strong>{formatINR(item.price * item.quantity)}</strong>
            </div>
          ))}
          <div className="cost-row">
            <span>Delivery + Platform + Taxes</span>
            <strong>
              {formatINR(
                (order.breakdown?.deliveryFee || 0) +
                  (order.breakdown?.platformFee || 0) +
                  (order.breakdown?.taxes || 0)
              )}
            </strong>
          </div>
          <div className="cost-row discount">
            <span>Discounts Applied {order.couponCode ? `(${order.couponCode})` : ''}</span>
            <strong>-{formatINR(order.breakdown?.discount || 0)}</strong>
          </div>
          <div className="cost-row total">
            <span>Final Demo Amount</span>
            <span>{formatINR(order.breakdown?.finalTotal)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          <Link to="/orders" className="btn btn-forest">
            View My Orders
          </Link>
          <Link to="/analytics" className="btn btn-outline">
            Check Savings Dashboard
          </Link>
          <Link to="/discover" className="btn btn-primary">
            Explore More Meals <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </div>
  );
}
