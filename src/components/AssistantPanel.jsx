import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, Plus, Send, Sparkles, X } from 'lucide-react';
import { AppContext } from '../context/AppContext';
import { CartContext } from '../context/CartContext';
import { DataContext } from '../context/DataContext';
import { useTranslation } from '../hooks/useTranslation';
import { computeSpendingAnalytics } from '../services/analyticsService';
import { queryBudgetAssistant } from '../services/assistantService';
import { formatINR } from '../utils/formatters';

const QUICK_PROMPTS = [
  'What can I eat under ₹100?',
  'Suggest a combo for ₹150',
  'Which meals are vegetarian?',
  'Show the cheapest available meals',
  'What is my remaining budget?',
];

export function AssistantPanel() {
  const { assistantOpen, setAssistantOpen, budget } = useContext(AppContext);
  const { foods, orders } = useContext(DataContext);
  const { cart, feeRules, couponCode, addToCart } = useContext(CartContext);
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'bot',
      text: 'Hi! I read our live sample campus menu and your ₹ budget. Ask me what you can eat under a budget, for vegetarian picks, combos, or cheaper swaps.',
      suggestedMeals: [],
      actions: [],
    },
  ]);

  const analytics = computeSpendingAnalytics({ orders, dailyBudget: budget, timeframe: 'week' });

  const handleSend = (customPrompt) => {
    const query = (customPrompt ?? input).trim();
    if (!query) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query };
    const response = queryBudgetAssistant({
      prompt: query,
      foods,
      budget,
      dailySpent: analytics.dailySpend,
      cart,
      feeRules,
      couponCode,
    });

    const botMsg = {
      id: `b-${Date.now() + 1}`,
      role: 'bot',
      text: response.text,
      suggestedMeals: response.suggestedMeals || [],
      actions: response.actions || [],
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    if (customPrompt === undefined) setInput('');
  };

  return (
    <>
      <button
        type="button"
        className="assistant-fab"
        onClick={() => setAssistantOpen((o) => !o)}
        aria-label={t('assistant.title')}
      >
        <Sparkles size={18} />
        <span>Budget Assistant</span>
      </button>

      {assistantOpen && (
        <aside className="assistant-drawer" aria-label={t('assistant.title')}>
          <div className="assistant-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Bot size={20} />
              <div>
                <div style={{ fontWeight: 800, fontSize: '0.94rem' }}>{t('assistant.title')}</div>
                <div style={{ fontSize: '0.72rem', color: '#CDE0D4' }}>{t('assistant.subtitle')}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAssistantOpen(false)}
              aria-label={t('common.close')}
              style={{
                background: 'rgba(255,255,255,0.14)',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: 8,
                width: 30,
                height: 30,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <X size={16} />
            </button>
          </div>

          <div
            style={{
              padding: '8px 12px',
              background: '#FFFFFF',
              borderBottom: '1px solid var(--bb-border)',
              display: 'flex',
              gap: 6,
              overflowX: 'auto',
            }}
          >
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                className="chip-btn"
                style={{ fontSize: '0.72rem', padding: '5px 10px', whiteSpace: 'nowrap' }}
                onClick={() => handleSend(q)}
              >
                {q}
              </button>
            ))}
          </div>

          <div className="assistant-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`chat-bubble ${msg.role}`}>
                <div>{msg.text}</div>

                {msg.suggestedMeals && msg.suggestedMeals.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 10 }}>
                    {msg.suggestedMeals.map((meal) => (
                      <div
                        key={meal.id}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          padding: '6px 8px',
                          background: 'var(--bb-bg)',
                          borderRadius: 8,
                          border: '1px solid var(--bb-border)',
                          fontSize: '0.78rem',
                        }}
                      >
                        <div>
                          <strong>{meal.name}</strong> · {formatINR(meal.price)}
                        </div>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          style={{ padding: '4px 8px', fontSize: '0.72rem' }}
                          onClick={() => addToCart(meal)}
                        >
                          <Plus size={12} /> Add
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {msg.actions && msg.actions.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
                    {msg.actions.map((act) => (
                      <button
                        key={act.to}
                        type="button"
                        className="btn btn-outline btn-sm"
                        style={{ padding: '4px 9px', fontSize: '0.74rem' }}
                        onClick={() => {
                          navigate(act.to);
                          setAssistantOpen(false);
                        }}
                      >
                        {act.label} <ArrowRight size={12} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div
            style={{
              padding: 12,
              background: '#FFFFFF',
              borderTop: '1px solid var(--bb-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              style={{ display: 'flex', gap: 8 }}
            >
              <input
                type="text"
                className="input"
                placeholder={t('assistant.placeholder')}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Ask BudgetBite assistant"
              />
              <button type="submit" className="btn btn-primary" aria-label={t('assistant.send')}>
                <Send size={16} />
              </button>
            </form>
            <div style={{ fontSize: '0.68rem', color: 'var(--bb-text-muted)' }}>
              {t('assistant.disclaimer')}
            </div>
          </div>
        </aside>
      )}
    </>
  );
}
