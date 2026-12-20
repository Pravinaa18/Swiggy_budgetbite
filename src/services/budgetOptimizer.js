function scoreFoodValue(food) {
  // Higher rating, faster delivery, lower cost, and balanced calories yield higher value
  const ratingScore = Number(food.rating || 4) * 20;
  const speedBonus = Math.max(0, 30 - Number(food.deliveryMins || 20));
  const affordabilityScore = Math.max(10, 180 - Number(food.price || 100));
  return Math.round(ratingScore + speedBonus + affordabilityScore * 0.45);
}

export function filterMeals(foods, filters = {}) {
  const {
    budget = 300,
    cuisine = 'All',
    diet = 'all',
    category = 'All',
    maxTime = 45,
    minRating = 0,
    mealType = 'all',
    search = '',
    sortBy = 'best-value',
    enforceBudget = true,
  } = filters;

  const q = search.trim().toLowerCase();

  const filtered = foods.filter((food) => {
    if (enforceBudget && food.price > Number(budget)) return false;
    if (cuisine !== 'All' && food.cuisine !== cuisine) return false;
    if (category !== 'All' && food.category !== category) return false;
    if (diet === 'veg' && !food.isVeg) return false;
    if (diet === 'nonveg' && food.isVeg) return false;
    if (Number(food.deliveryMins) > Number(maxTime)) return false;
    if (Number(food.rating) < Number(minRating)) return false;
    if (mealType !== 'all' && !(food.mealTypes || []).includes(mealType)) return false;
    if (q) {
      const hay = `${food.name} ${food.restaurant} ${food.cuisine} ${food.category} ${food.tag}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (sortBy === 'lowest-price') {
    sorted.sort((a, b) => a.price - b.price || b.rating - a.rating);
  } else if (sortBy === 'highest-rating') {
    sorted.sort((a, b) => b.rating - a.rating || a.price - b.price);
  } else if (sortBy === 'fastest') {
    sorted.sort((a, b) => a.deliveryMins - b.deliveryMins || a.price - b.price);
  } else {
    sorted.sort((a, b) => scoreFoodValue(b) - scoreFoodValue(a));
  }

  return sorted;
}

/**
 * Combinatorial Smart Budget Optimization Engine.
 * Calculates 1-item, 2-item, and 3-item meal combinations directly from the active dataset.
 */
export function optimizeMealBudget(foods, options = {}) {
  const {
    budget = 150,
    diet = 'all',
    preferredCuisine = 'All',
    mealType = 'all',
    maxResults = 6,
  } = options;

  const cap = Number(budget);
  const eligible = foods.filter((f) => {
    if (f.price > cap) return false;
    if (diet === 'veg' && !f.isVeg) return false;
    if (diet === 'nonveg' && f.isVeg) return false;
    if (preferredCuisine !== 'All' && f.cuisine !== preferredCuisine) return false;
    if (mealType !== 'all' && !(f.mealTypes || []).includes(mealType)) return false;
    return true;
  });

  // Sort eligible by affordability & value to bound search space cleanly
  const pool = [...eligible].sort((a, b) => scoreFoodValue(b) - scoreFoodValue(a)).slice(0, 18);

  const combos = [];

  // 1-item options (good solo meals near budget sweet spot)
  for (const item of pool) {
    const remaining = cap - item.price;
    const utilization = cap > 0 ? item.price / cap : 0;
    const valueScore = Math.round(scoreFoodValue(item) + utilization * 35);
    combos.push({
      id: `combo-${item.id}`,
      items: [item],
      totalPrice: item.price,
      itemCount: 1,
      remainingBudget: remaining,
      avgRating: item.rating,
      valueScore,
      reason: `Single hearty option (${item.name}) leaving ₹${remaining} unspent.`,
    });
  }

  // 2-item combinations (diverse pairing preferred, e.g. main + drink/snack)
  for (let i = 0; i < pool.length; i += 1) {
    for (let j = i + 1; j < pool.length; j += 1) {
      const a = pool[i];
      const b = pool[j];
      const total = a.price + b.price;
      if (total <= cap) {
        const remaining = cap - total;
        const diversityBonus = a.category !== b.category ? 28 : 10;
        const utilizationBonus = Math.round((total / Math.max(1, cap)) * 48);
        const avgRating = Number(((a.rating + b.rating) / 2).toFixed(1));
        const valueScore = Math.round(
          (scoreFoodValue(a) + scoreFoodValue(b)) / 2 + diversityBonus + utilizationBonus
        );

        combos.push({
          id: `combo-${a.id}-${b.id}`,
          items: [a, b],
          totalPrice: total,
          itemCount: 2,
          remainingBudget: remaining,
          avgRating,
          valueScore,
          reason:
            a.category !== b.category
              ? `Balanced ${a.category} + ${b.category} pairing using ${Math.round((total / cap) * 100)}% of your ₹${cap} budget.`
              : `Two-dish value combo rated ${avgRating}★ with ₹${remaining} left over.`,
        });
      }
    }
  }

  // 3-item combinations (for larger student budgets)
  const cheapestPool = [...pool].sort((a, b) => a.price - b.price).slice(0, 12);
  for (let i = 0; i < cheapestPool.length; i += 1) {
    for (let j = i + 1; j < cheapestPool.length; j += 1) {
      for (let k = j + 1; k < cheapestPool.length; k += 1) {
        const a = cheapestPool[i];
        const b = cheapestPool[j];
        const c = cheapestPool[k];
        const total = a.price + b.price + c.price;
        if (total <= cap) {
          const remaining = cap - total;
          const uniqueCats = new Set([a.category, b.category, c.category]).size;
          const avgRating = Number(((a.rating + b.rating + c.rating) / 3).toFixed(1));
          const valueScore = Math.round(
            (scoreFoodValue(a) + scoreFoodValue(b) + scoreFoodValue(c)) / 3 +
              uniqueCats * 16 +
              (total / Math.max(1, cap)) * 52
          );
          combos.push({
            id: `combo-${a.id}-${b.id}-${c.id}`,
            items: [a, b, c],
            totalPrice: total,
            itemCount: 3,
            remainingBudget: remaining,
            avgRating,
            valueScore,
            reason: `3-item feast (${uniqueCats} categories) maximizing variety while keeping ₹${remaining} under budget.`,
          });
        }
      }
    }
  }

  // Deduplicate and rank multi-item combos highly alongside top solo matches
  combos.sort((a, b) => b.valueScore - a.valueScore || a.remainingBudget - b.remainingBudget);

  // Pick top balanced set ensuring multi-item combos appear first if available
  const multiCombos = combos.filter((c) => c.itemCount >= 2).slice(0, Math.max(4, maxResults - 2));
  const soloMatches = combos.filter((c) => c.itemCount === 1).slice(0, 2);
  const topMatches = [...multiCombos, ...soloMatches].slice(0, maxResults);

  // Find a pricier reference meal above or near budget to illustrate comparative savings
  const pricierAlternative =
    [...foods]
      .filter((f) => f.price > (topMatches[0]?.totalPrice || cap * 0.7))
      .sort((a, b) => a.price - b.price)[0] || null;

  return {
    matches: topMatches,
    eligibleSingles: eligible.sort((a, b) => a.price - b.price),
    pricierAlternative,
  };
}

/**
 * Finds lower-cost smart alternatives for an expensive meal or cart item.
 */
export function findSmartAlternatives(targetFood, allFoods, maxSuggestions = 3) {
  if (!targetFood) return [];
  const candidates = allFoods
    .filter((f) => f.id !== targetFood.id && f.price < targetFood.price)
    .map((candidate) => {
      const savings = targetFood.price - candidate.price;
      let similarity = 0;
      if (candidate.category === targetFood.category) similarity += 40;
      if (candidate.cuisine === targetFood.cuisine) similarity += 30;
      if (candidate.isVeg === targetFood.isVeg) similarity += 20;
      const overlapMeals = (candidate.mealTypes || []).filter((m) =>
        (targetFood.mealTypes || []).includes(m)
      ).length;
      similarity += overlapMeals * 10;

      const reasonParts = [];
      if (candidate.category === targetFood.category) reasonParts.push(`Same ${candidate.category} category`);
      if (candidate.cuisine === targetFood.cuisine) reasonParts.push(`${candidate.cuisine} flavour`);
      if (candidate.rating >= 4.6) reasonParts.push(`High ${candidate.rating}★ rating`);
      if (reasonParts.length === 0) reasonParts.push('Budget-friendly campus favourite');

      return {
        original: targetFood,
        alternative: candidate,
        savings,
        similarity,
        explanation: `If you choose ${targetFood.name} (₹${targetFood.price}) instead of ${candidate.name} (₹${candidate.price}), you spend ₹${savings} more. ${reasonParts.join(' · ')}.`,
      };
    })
    .sort((a, b) => b.similarity - a.similarity || b.savings - a.savings);

  return candidates.slice(0, maxSuggestions);
}

/**
 * Preset generator for Combo Builder modes.
 */
export function buildPresetCombo(foods, mode, budget = 150, diet = 'all') {
  const cap = Number(budget);
  const eligible = foods.filter((f) => {
    if (f.price > cap) return false;
    if (diet === 'veg' && !f.isVeg) return false;
    if (diet === 'nonveg' && f.isVeg) return false;
    return true;
  });

  if (eligible.length === 0) return [];

  if (mode === 'lowest-cost') {
    const sorted = [...eligible].sort((a, b) => a.price - b.price);
    const chosen = [];
    let running = 0;
    for (const item of sorted) {
      if (chosen.length >= 2) break;
      if (running + item.price <= cap) {
        chosen.push({ ...item, quantity: 1 });
        running += item.price;
      }
    }
    return chosen;
  }

  if (mode === 'most-items') {
    const sorted = [...eligible].sort((a, b) => a.price - b.price);
    const chosen = [];
    let running = 0;
    for (const item of sorted) {
      if (running + item.price <= cap) {
        chosen.push({ ...item, quantity: 1 });
        running += item.price;
      }
      if (chosen.length >= 5) break;
    }
    return chosen;
  }

  // Default: 'best-value'
  const { matches } = optimizeMealBudget(foods, { budget: cap, diet, maxResults: 3 });
  const best = matches.find((m) => m.itemCount >= 2) || matches[0];
  return best ? best.items.map((item) => ({ ...item, quantity: 1 })) : [];
}
