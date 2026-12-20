import { DEFAULT_FEE_RULES, DEMO_COUPONS } from '../data/mockData';

export function validateCoupon(code, cartItems = [], subtotal = 0, coupons = DEMO_COUPONS) {
  const normalized = String(code || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, message: 'Enter a coupon code to validate.', discount: 0, coupon: null };
  }

  const coupon = coupons.find((c) => c.code === normalized);
  if (!coupon) {
    return { valid: false, message: `Coupon "${normalized}" was not found in demo offers.`, discount: 0, coupon: null };
  }

  if (cartItems.length === 0 || subtotal <= 0) {
    return { valid: false, message: 'Add at least one item to your cart before applying a coupon.', discount: 0, coupon };
  }

  if (subtotal < coupon.minOrder) {
    const gap = coupon.minOrder - subtotal;
    return {
      valid: false,
      message: `Add ₹${gap} more to reach the ₹${coupon.minOrder} minimum order for ${coupon.code}.`,
      discount: 0,
      coupon,
    };
  }

  if (coupon.vegOnly && cartItems.some((item) => item.isVeg === false)) {
    return {
      valid: false,
      message: `${coupon.code} applies only when all cart items are vegetarian.`,
      discount: 0,
      coupon,
    };
  }

  let discount = 0;
  if (coupon.type === 'flat') {
    discount = Math.min(coupon.value, subtotal);
  } else {
    discount = Math.min(Math.round((subtotal * coupon.value) / 100), coupon.maxDiscount || subtotal);
  }

  return {
    valid: true,
    message: `${coupon.code} applied! You save ₹${discount}.`,
    discount,
    coupon,
  };
}

export function calculateTrueCost({
  items = [],
  feeRules = DEFAULT_FEE_RULES,
  couponCode = '',
  coupons = DEMO_COUPONS,
  budget = 150,
}) {
  const subtotal = items.reduce((sum, item) => sum + Number(item.price) * Number(item.quantity || 1), 0);
  const totalItems = items.reduce((sum, item) => sum + Number(item.quantity || 1), 0);

  if (subtotal <= 0) {
    return {
      subtotal: 0,
      totalItems: 0,
      deliveryFee: 0,
      platformFee: 0,
      taxes: 0,
      studentDiscount: 0,
      couponDiscount: 0,
      totalDiscount: 0,
      finalPayable: 0,
      withinBudget: true,
      budgetDelta: budget,
      couponValidation: { valid: false, message: '', discount: 0, coupon: null },
      freeDeliveryRemaining: feeRules.freeDeliveryThreshold,
    };
  }

  const deliveryFee =
    subtotal >= Number(feeRules.freeDeliveryThreshold || 9999) ? 0 : Number(feeRules.deliveryFee || 0);
  const platformFee = Number(feeRules.platformFee || 0);
  const taxes = Math.round((subtotal * Number(feeRules.gstPercent || 0)) / 100);
  const studentDiscount = Math.round((subtotal * Number(feeRules.studentDiscountPercent || 0)) / 100);

  const couponValidation = couponCode
    ? validateCoupon(couponCode, items, subtotal, coupons)
    : { valid: false, message: '', discount: 0, coupon: null };

  const couponDiscount = couponValidation.valid ? couponValidation.discount : 0;
  const totalDiscount = studentDiscount + couponDiscount;

  const finalPayable = Math.max(0, subtotal + deliveryFee + platformFee + taxes - totalDiscount);
  const budgetDelta = Number(budget) - finalPayable;
  const freeDeliveryRemaining = Math.max(0, Number(feeRules.freeDeliveryThreshold || 0) - subtotal);

  return {
    subtotal,
    totalItems,
    deliveryFee,
    platformFee,
    taxes,
    studentDiscount,
    couponDiscount,
    totalDiscount,
    finalPayable,
    withinBudget: finalPayable <= Number(budget),
    budgetDelta,
    couponValidation,
    freeDeliveryRemaining,
  };
}

export function calculateGroupSplit({
  members = [],
  feeRules = DEFAULT_FEE_RULES,
  combinedBudget = 500,
}) {
  const allItems = members.flatMap((m) =>
    (m.items || []).map((item) => ({ ...item, memberId: m.id, memberName: m.name }))
  );

  const cost = calculateTrueCost({
    items: allItems,
    feeRules,
    couponCode: allItems.reduce((s, i) => s + i.price * (i.quantity || 1), 0) >= 260 ? 'HOSTEL40' : '',
    budget: combinedBudget,
  });

  const activeMembers = members.filter((m) => (m.items || []).length > 0);
  const sharedCharges = cost.deliveryFee + cost.platformFee + cost.taxes - cost.totalDiscount;
  const activeCount = Math.max(1, activeMembers.length);
  const perMemberShared = activeMembers.length > 0 ? Math.round(sharedCharges / activeCount) : 0;

  const memberShares = members.map((member) => {
    const itemsSubtotal = (member.items || []).reduce(
      (sum, it) => sum + Number(it.price) * Number(it.quantity || 1),
      0
    );
    const hasItems = (member.items || []).length > 0;
    const estimatedShare = hasItems ? Math.max(0, itemsSubtotal + perMemberShared) : 0;
    const budgetLimit = Number(member.budget || 0);
    return {
      ...member,
      itemsSubtotal,
      sharedChargeShare: hasItems ? perMemberShared : 0,
      estimatedShare,
      withinIndividualBudget: estimatedShare <= budgetLimit,
      budgetGap: budgetLimit - estimatedShare,
    };
  });

  const avgPerPerson = members.length > 0 ? Math.round(cost.finalPayable / members.length) : 0;

  return {
    ...cost,
    memberShares,
    avgPerPerson,
    fitsCombinedBudget: cost.finalPayable <= Number(combinedBudget),
    combinedBudgetDelta: Number(combinedBudget) - cost.finalPayable,
  };
}
