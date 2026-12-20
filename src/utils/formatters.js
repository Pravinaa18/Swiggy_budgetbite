export function formatINR(amount) {
  const num = Number(amount || 0);
  return `₹${Math.round(num)}`;
}

export function formatDateShort(isoString) {
  try {
    const d = new Date(isoString);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export function createFoodFallbackSvg(title = 'BudgetBite Meal', category = 'Meals') {
  const paletteMap = {
    'South Indian': ['#173D2B', '#F26B38'],
    'North Indian': ['#3B2314', '#E57A3C'],
    Chinese: ['#263238', '#F26B38'],
    Snacks: ['#2A472A', '#E8833A'],
    Healthy: ['#1D5236', '#27834A'],
    Beverages: ['#1B3C4B', '#3E9D85'],
    'Fast Food': ['#4A2218', '#F26B38'],
  };
  const [bg, accent] = paletteMap[category] || ['#173D2B', '#F26B38'];
  const safeTitle = String(title).slice(0, 26).replace(/[&<>"]/g, '');
  const safeCat = String(category).slice(0, 18).replace(/[&<>"]/g, '');

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="380" viewBox="0 0 600 380">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg}"/>
        <stop offset="100%" stop-color="#0F2419"/>
      </linearGradient>
    </defs>
    <rect width="600" height="380" fill="url(#g)"/>
    <circle cx="490" cy="70" r="95" fill="${accent}" opacity="0.22"/>
    <circle cx="110" cy="310" r="110" fill="${accent}" opacity="0.16"/>
    <circle cx="300" cy="155" r="64" fill="#FAF8F3" opacity="0.14"/>
    <circle cx="300" cy="155" r="46" fill="${accent}" opacity="0.9"/>
    <path d="M282 155h36M300 137v36" stroke="#FAF8F3" stroke-width="6" stroke-linecap="round"/>
    <text x="300" y="255" text-anchor="middle" fill="#FAF8F3" font-family="sans-serif" font-size="24" font-weight="700">${safeTitle}</text>
    <text x="300" y="286" text-anchor="middle" fill="#FFB08E" font-family="sans-serif" font-size="14" font-weight="600">${safeCat} · Sample Dish</text>
  </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}
