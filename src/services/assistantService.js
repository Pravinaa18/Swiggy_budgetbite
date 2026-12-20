import { optimizeMealBudget, findSmartAlternatives } from './budgetOptimizer';
import { calculateTrueCost } from './costCalculator';

export function queryBudgetAssistant({
  prompt,
  foods = [],
  budget = 150,
  dailySpent = 0,
  cart = [],
  feeRules,
  couponCode = '',
}) {
  const text = String(prompt || '').trim();
  const lower = text.toLowerCase();

  if (!text) {
    return {
      text: 'Ask me about meals under a budget, cheapest dishes, vegetarian picks, combos, remaining daily budget, or cheaper alternatives!',
      suggestedMeals: [],
      actions: [],
    };
  }

  const numMatch = text.match(/(\d{2,4})/);
  const targetBudget = numMatch ? Number(numMatch[1]) : Number(budget);
  const vegRequested = /\b(veg|vegetarian|shakahari|சைவ)\b/i.test(lower) && !/non[-\s]?veg/i.test(lower);
  const nonVegRequested = /non[-\s]?veg|chicken|egg|meat/i.test(lower);
  const diet = vegRequested ? 'veg' : nonVegRequested ? 'nonveg' : 'all';

  // 1. Remaining budget query
  if (/remaining|left|balance|spent today|budget left/i.test(lower)) {
    const remaining = Math.max(0, Number(budget) - Number(dailySpent));
    const cartCost = calculateTrueCost({ items: cart, feeRules, couponCode, budget });
    const affordableNow = foods
      .filter((f) => f.price <= remaining)
      .sort((a, b) => b.rating - a.rating)
      .slice(0, 3);

    return {
      text: `Your daily budget is ₹${budget}. You have spent ₹${dailySpent} today, leaving ₹${remaining} remaining.${
        cart.length > 0
          ? ` Your current cart true payable total (including sample fees) is ₹${cartCost.finalPayable}.`
          : ''
      }`,
      suggestedMeals: affordableNow,
      actions: [
        { label: 'Open Smart Meal Finder', to: '/smart-finder' },
        { label: 'View Savings Dashboard', to: '/analytics' },
      ],
    };
  }

  // 2. Alternative / save money query
  if (/alternative|save|cheaper|replace|instead|swap/i.test(lower)) {
    const target =
      foods.find((f) => lower.includes(f.name.toLowerCase())) ||
      [...cart].sort((a, b) => b.price - a.price)[0] ||
      [...foods].sort((a, b) => b.price - a.price)[0];

    const alts = findSmartAlternatives(target, foods, 2);
    if (alts.length > 0) {
      const best = alts[0];
      return {
        text: `Smart Swap for ${target.name} (₹${target.price}): Switch to ${best.alternative.name} at ₹${best.alternative.price} from ${best.alternative.restaurant} and save ₹${best.savings}!`,
        suggestedMeals: [best.alternative],
        actions: [{ label: 'Open Budget Optimizer', to: '/optimizer' }],
      };
    }
  }

  // 3. Cheapest meals query
  if (/cheapest|lowest|pocket|least|minimum|under 50/i.test(lower)) {
    const pool = foods
      .filter((f) => (diet === 'veg' ? f.isVeg : diet === 'nonveg' ? !f.isVeg : true))
      .sort((a, b) => a.price - b.price)
      .slice(0, 3);
    const listText = pool.map((f) => `${f.name} (₹${f.price})`).join(', ');
    return {
      text: `The cheapest ${diet === 'veg' ? 'vegetarian ' : ''}options in our sample campus menu are: ${listText}.`,
      suggestedMeals: pool,
      actions: [{ label: 'Explore All Low-Cost Meals', to: '/smart-finder' }],
    };
  }

  // 4. Combo query
  if (/combo|combination|pair|two|thali|feast|mix/i.test(lower)) {
    const { matches } = optimizeMealBudget(foods, { budget: targetBudget, diet, maxResults: 3 });
    const multi = matches.find((m) => m.itemCount >= 2) || matches[0];
    if (multi) {
      const names = multi.items.map((i) => `${i.name} (₹${i.price})`).join(' + ');
      return {
        text: `Best combo within ₹${targetBudget}: ${names} = ₹${multi.totalPrice} (₹${multi.remainingBudget} remaining). ${multi.reason}`,
        suggestedMeals: multi.items,
        actions: [
          { label: 'Customize in Combo Builder', to: '/combo-builder' },
          { label: 'Open Budget Optimizer', to: '/optimizer' },
        ],
      };
    }
  }

  // 5. General meal search under ₹X or vegetarian query
  if (numMatch || /eat|suggest|meal|food|hungry|lunch|dinner|breakfast|snack|veg/i.test(lower)) {
    const matches = foods
      .filter((f) => f.price <= targetBudget)
      .filter((f) => (diet === 'veg' ? f.isVeg : diet === 'nonveg' ? !f.isVeg : true))
      .sort((a, b) => b.rating - a.rating || a.price - b.price);

    if (matches.length === 0) {
      const cheapest = [...foods].sort((a, b) => a.price - b.price)[0];
      return {
        text: `No sample dishes fit within ₹${targetBudget}${diet === 'veg' ? ' (veg)' : ''}. The most affordable dish available is ${cheapest.name} at ₹${cheapest.price}.`,
        suggestedMeals: [cheapest],
        actions: [{ label: 'Adjust Budget in Finder', to: '/smart-finder' }],
      };
    }

    const top3 = matches.slice(0, 3);
    const { matches: combos } = optimizeMealBudget(foods, { budget: targetBudget, diet, maxResults: 2 });
    const comboHint =
      combos[0] && combos[0].itemCount >= 2
        ? ` You can also pair ${combos[0].items.map((i) => i.name).join(' + ')} for ₹${combos[0].totalPrice}.`
        : '';

    return {
      text: `Found ${matches.length} ${diet === 'veg' ? 'vegetarian ' : ''}options under ₹${targetBudget}. Top picks: ${top3
        .map((m) => `${m.name} (₹${m.price}, ${m.rating}★)`)
        .join(', ')}.${comboHint}`,
      suggestedMeals: top3,
      actions: [{ label: 'View All Matches', to: '/smart-finder' }],
    };
  }

  // Helpful fallback
  return {
    text: `I didn't find a specific budget or food keyword in "${text}". Try asking: "What can I eat under ₹100?", "Suggest a combo for ₹150", "Which meals are vegetarian?", or "What is my remaining budget?"`,
    suggestedMeals: [],
    actions: [
      { label: 'Smart Meal Finder', to: '/smart-finder' },
      { label: 'Budget Optimizer', to: '/optimizer' },
    ],
  };
}
