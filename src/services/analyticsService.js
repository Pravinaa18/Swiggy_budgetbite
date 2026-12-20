export function computeSpendingAnalytics({
  orders = [],
  dailyBudget = 150,
  timeframe = 'week',
}) {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const weekCutoff = startOfToday - 6 * 24 * 60 * 60 * 1000;
  const monthCutoff = startOfToday - 29 * 24 * 60 * 60 * 1000;

  const filteredOrders = orders.filter((order) => {
    const t = new Date(order.createdAt).getTime();
    if (timeframe === 'week') return t >= weekCutoff;
    if (timeframe === 'month') return t >= monthCutoff;
    return true;
  });

  const todayOrders = orders.filter((o) => new Date(o.createdAt).getTime() >= startOfToday);
  const weekOrders = orders.filter((o) => new Date(o.createdAt).getTime() >= weekCutoff);
  const monthOrders = orders.filter((o) => new Date(o.createdAt).getTime() >= monthCutoff);

  const sumFinal = (list) => list.reduce((s, o) => s + Number(o.breakdown?.finalTotal || 0), 0);
  const sumSavings = (list) =>
    list.reduce(
      (s, o) => s + Number(o.breakdown?.discount || 0) + Number(o.alternativeSavings || 0),
      0
    );

  const dailySpend = sumFinal(todayOrders);
  const weeklySpend = sumFinal(weekOrders);
  const monthlySpend = sumFinal(monthOrders);

  const totalSpentInView = sumFinal(filteredOrders);
  const totalSavingsInView = sumSavings(filteredOrders);
  const avgMealCost =
    filteredOrders.length > 0 ? Math.round(totalSpentInView / filteredOrders.length) : 0;

  const budgetUsagePct =
    dailyBudget > 0 ? Math.min(200, Math.round((dailySpend / Number(dailyBudget)) * 100)) : 0;

  // Category breakdown from actual items in filteredOrders
  const categoryMap = {};
  filteredOrders.forEach((order) => {
    (order.items || []).forEach((item) => {
      const cat = item.category || 'Other';
      categoryMap[cat] = (categoryMap[cat] || 0) + Number(item.price || 0) * Number(item.quantity || 1);
    });
  });

  const categoryBreakdown = Object.entries(categoryMap)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  // Build 7-day Budget vs Actual series
  const dailySeries = [];
  for (let offset = 6; offset >= 0; offset -= 1) {
    const dayStart = startOfToday - offset * 24 * 60 * 60 * 1000;
    const dayEnd = dayStart + 24 * 60 * 60 * 1000;
    const d = new Date(dayStart);
    const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
    const dayOrders = orders.filter((o) => {
      const ot = new Date(o.createdAt).getTime();
      return ot >= dayStart && ot < dayEnd;
    });
    const actual = sumFinal(dayOrders);
    const saved = sumSavings(dayOrders);
    dailySeries.push({
      label,
      budget: Number(dailyBudget),
      actual,
      saved,
    });
  }

  return {
    filteredCount: filteredOrders.length,
    dailySpend,
    weeklySpend,
    monthlySpend,
    totalSpentInView,
    totalSavingsInView,
    weeklySavings: sumSavings(weekOrders),
    avgMealCost,
    budgetUsagePct,
    categoryBreakdown,
    dailySeries,
  };
}
