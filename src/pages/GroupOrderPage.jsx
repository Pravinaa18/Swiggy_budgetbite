import { useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Info, Plus, ShoppingBag, Trash2, UserPlus, Users } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { DataContext } from '../context/DataContext';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useTranslation } from '../hooks/useTranslation';
import { calculateGroupSplit } from '../services/costCalculator';
import { formatINR } from '../utils/formatters';

const DEFAULT_GROUP = {
  groupName: 'Hostel Wing C Study Night',
  combinedBudget: 400,
  members: [
    { id: 'm-1', name: 'Aarav', budget: 130, items: [] },
    { id: 'm-2', name: 'Diya', budget: 130, items: [] },
    { id: 'm-3', name: 'Karthik', budget: 140, items: [] },
  ],
};

export function GroupOrderPage() {
  const { showToast } = useContext(AppContext);
  const { foods } = useContext(DataContext);
  const { feeRules, addMultipleToCart } = useContext(CartContext);
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [group, setGroup] = useLocalStorage('campus_group_order', DEFAULT_GROUP);
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberBudget, setNewMemberBudget] = useState(120);
  const [selectedFoodByMember, setSelectedFoodByMember] = useState({});
  const [groupConfirmed, setGroupConfirmed] = useState(false);

  // Seed default items once if empty for quick demo
  const split = useMemo(
    () =>
      calculateGroupSplit({
        members: group.members,
        feeRules,
        combinedBudget: group.combinedBudget,
      }),
    [group, feeRules]
  );

  const handleAddMember = (e) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    setGroup((prev) => ({
      ...prev,
      members: [
        ...prev.members,
        {
          id: `m-${Date.now()}`,
          name: newMemberName.trim(),
          budget: Number(newMemberBudget) || 120,
          items: [],
        },
      ],
    }));
    setNewMemberName('');
    showToast('Member added to campus group order.', 'success');
  };

  const removeMember = (memberId) => {
    setGroup((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== memberId),
    }));
  };

  const addItemForMember = (memberId) => {
    const foodId = selectedFoodByMember[memberId] || foods[0]?.id;
    const food = foods.find((f) => f.id === foodId);
    if (!food) return;

    setGroupConfirmed(false);
    setGroup((prev) => ({
      ...prev,
      members: prev.members.map((m) => {
        if (m.id !== memberId) return m;
        const existing = (m.items || []).find((i) => i.id === food.id);
        const nextItems = existing
          ? m.items.map((i) => (i.id === food.id ? { ...i, quantity: i.quantity + 1 } : i))
          : [...(m.items || []), { ...food, quantity: 1 }];
        return { ...m, items: nextItems };
      }),
    }));
  };

  const removeItemFromMember = (memberId, foodId) => {
    setGroupConfirmed(false);
    setGroup((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId
          ? { ...m, items: (m.items || []).filter((i) => i.id !== foodId) }
          : m
      ),
    }));
  };

  const updateMemberBudget = (memberId, val) => {
    setGroup((prev) => ({
      ...prev,
      members: prev.members.map((m) =>
        m.id === memberId ? { ...m, budget: Math.max(0, Number(val) || 0) } : m
      ),
    }));
  };

  const loadSampleSelections = () => {
    setGroupConfirmed(false);
    setGroup((prev) => ({
      ...prev,
      members: prev.members.map((m, idx) => {
        const pick = foods[(idx * 3) % foods.length];
        const drink = foods.find((f) => f.category === 'Beverages') || foods[1];
        return {
          ...m,
          items: [
            { ...pick, quantity: 1 },
            ...(idx === 0 && drink ? [{ ...drink, quantity: 1 }] : []),
          ],
        };
      }),
    }));
    showToast('Loaded sample campus group selections.', 'info');
  };

  const sendGroupToCart = () => {
    const allItems = group.members.flatMap((m) => m.items || []);
    if (allItems.length === 0) return;
    addMultipleToCart(allItems, group.groupName);
    navigate('/cart');
  };

  return (
    <div>
      <section className="page-header">
        <div className="container">
          <span className="kicker">HOSTEL &amp; FRIEND SPLITS</span>
          <h1>{t('group.title')}</h1>
          <p>{t('group.subtitle')}</p>
        </div>
      </section>

      <div className="container section-block">
        <div className="alert-banner alert-info" style={{ marginBottom: 22 }}>
          <Info size={18} style={{ flexShrink: 0 }} />
          <span>{t('group.simNote')}</span>
        </div>

        <div className="split-layout">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Group Config */}
            <div className="card card-pad">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
                <h2 style={{ fontSize: '1.2rem' }}>{t('group.createGroup')}</h2>
                <button type="button" className="btn btn-outline btn-sm" onClick={loadSampleSelections}>
                  Auto-fill Sample Items
                </button>
              </div>

              <div className="grid-2" style={{ marginBottom: 16 }}>
                <label className="field-group">
                  <span className="field-label">{t('group.groupName')}</span>
                  <input
                    className="input"
                    value={group.groupName}
                    onChange={(e) => setGroup((prev) => ({ ...prev, groupName: e.target.value }))}
                  />
                </label>
                <label className="field-group">
                  <span className="field-label">{t('group.combinedBudget')} (₹)</span>
                  <input
                    type="number"
                    className="input"
                    value={group.combinedBudget}
                    onChange={(e) =>
                      setGroup((prev) => ({ ...prev, combinedBudget: Math.max(0, Number(e.target.value) || 0) }))
                    }
                  />
                </label>
              </div>

              <form
                onSubmit={handleAddMember}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 10,
                  alignItems: 'flex-end',
                  paddingTop: 14,
                  borderTop: '1px solid var(--bb-border)',
                }}
              >
                <label className="field-group" style={{ flex: '1 1 180px' }}>
                  <span className="field-label">{t('group.memberName')}</span>
                  <input
                    className="input"
                    placeholder="e.g. Meera"
                    value={newMemberName}
                    onChange={(e) => setNewMemberName(e.target.value)}
                  />
                </label>
                <label className="field-group" style={{ width: 150 }}>
                  <span className="field-label">{t('group.memberBudget')}</span>
                  <input
                    type="number"
                    className="input"
                    value={newMemberBudget}
                    onChange={(e) => setNewMemberBudget(Number(e.target.value))}
                  />
                </label>
                <button type="submit" className="btn btn-forest">
                  <UserPlus size={16} /> {t('group.addMember')}
                </button>
              </form>
            </div>

            {/* Member Cards */}
            {split.memberShares.map((member) => (
              <div key={member.id} className="card card-pad">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10,
                    marginBottom: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span className="stat-icon">
                      <Users size={17} />
                    </span>
                    <div>
                      <strong style={{ fontSize: '1.05rem' }}>{member.name}</strong>
                      <div style={{ fontSize: '0.78rem', color: 'var(--bb-text-muted)' }}>
                        Est. Share (incl. split fees): <strong>{formatINR(member.estimatedShare)}</strong>
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <label style={{ fontSize: '0.78rem', color: 'var(--bb-text-muted)' }}>
                      Budget ₹
                      <input
                        type="number"
                        className="input"
                        style={{ width: 78, marginLeft: 6, padding: '5px 8px', display: 'inline-block' }}
                        value={member.budget}
                        onChange={(e) => updateMemberBudget(member.id, e.target.value)}
                      />
                    </label>
                    <span className={`pill ${member.withinIndividualBudget ? 'pill-success' : 'pill-danger'}`}>
                      {member.withinIndividualBudget
                        ? 'Within budget'
                        : `Over by ${formatINR(Math.abs(member.budgetGap))}`}
                    </span>
                    {group.members.length > 1 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => removeMember(member.id)}
                        aria-label={`Remove ${member.name}`}
                      >
                        <Trash2 size={15} color="var(--bb-danger)" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Add dish for this member */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  <select
                    className="select"
                    value={selectedFoodByMember[member.id] || foods[0]?.id || ''}
                    onChange={(e) =>
                      setSelectedFoodByMember((prev) => ({ ...prev, [member.id]: e.target.value }))
                    }
                    aria-label={`Select dish for ${member.name}`}
                  >
                    {foods.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name} — {formatINR(f.price)} ({f.restaurant})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => addItemForMember(member.id)}
                  >
                    <Plus size={15} /> Add
                  </button>
                </div>

                {(member.items || []).length === 0 ? (
                  <p style={{ fontSize: '0.84rem', color: 'var(--bb-text-muted)' }}>
                    No dishes selected by {member.name} yet.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {member.items.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 10px',
                          background: 'var(--bb-bg)',
                          borderRadius: 'var(--radius-sm)',
                          border: '1px solid var(--bb-border)',
                          fontSize: '0.86rem',
                        }}
                      >
                        <span>
                          <strong>{item.name}</strong> × {item.quantity}
                        </span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <strong>{formatINR(item.price * item.quantity)}</strong>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ padding: 4 }}
                            onClick={() => removeItemFromMember(member.id, item.id)}
                            aria-label={`Remove ${item.name}`}
                          >
                            <Trash2 size={14} color="var(--bb-danger)" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Group Summary Aside */}
          <aside className="sticky-aside card card-pad" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <span className="kicker kicker-dark" style={{ marginBottom: 4 }}>
                {group.groupName}
              </span>
              <h2 style={{ fontSize: '1.25rem' }}>{t('group.groupSummary')}</h2>
            </div>

            <div>
              <div className="cost-row">
                <span>Items Subtotal ({split.totalItems} items)</span>
                <strong>{formatINR(split.subtotal)}</strong>
              </div>
              <div className="cost-row">
                <span>Sample Delivery + Platform Fee</span>
                <strong>{formatINR(split.deliveryFee + split.platformFee)}</strong>
              </div>
              <div className="cost-row">
                <span>Sample Taxes (GST)</span>
                <strong>{formatINR(split.taxes)}</strong>
              </div>
              <div className="cost-row discount">
                <span>Group Discounts (incl. HOSTEL40 if ≥ ₹260)</span>
                <strong>-{formatINR(split.totalDiscount)}</strong>
              </div>
              <div className="cost-row total">
                <span>{t('group.totalPayable')}</span>
                <span>{formatINR(split.finalPayable)}</span>
              </div>
              <div className="cost-row">
                <span>{t('group.perPersonShare')} ({group.members.length} members)</span>
                <strong>{formatINR(split.avgPerPerson)}</strong>
              </div>
            </div>

            <div className={`alert-banner ${split.fitsCombinedBudget ? 'alert-success' : 'alert-danger'}`}>
              <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
              <div>
                <strong>
                  {split.fitsCombinedBudget ? t('group.fitsGroupBudget') : t('group.exceedsGroupBudget')}
                </strong>
                <div>
                  {split.fitsCombinedBudget
                    ? `${formatINR(split.combinedBudgetDelta)} remaining under ${formatINR(group.combinedBudget)} limit.`
                    : `Over combined budget by ${formatINR(Math.abs(split.combinedBudgetDelta))}.`}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary"
                disabled={split.totalItems === 0}
                onClick={() => setGroupConfirmed(true)}
              >
                Finalize Simulated Group Summary
              </button>
              <button
                type="button"
                className="btn btn-forest"
                disabled={split.totalItems === 0}
                onClick={sendGroupToCart}
              >
                <ShoppingBag size={16} /> Load Group Items into My Cart
              </button>
            </div>

            {groupConfirmed && (
              <div className="alert-banner alert-success" style={{ fontSize: '0.82rem' }}>
                <div>
                  <strong>Group Summary Ready!</strong> Share split:{' '}
                  {split.memberShares
                    .map((m) => `${m.name}: ${formatINR(m.estimatedShare)}`)
                    .join(' · ')}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
