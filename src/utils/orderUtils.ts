import { CartItem, OrderSummary, Order, PaymentMethod } from '../types';
import { SUBSCRIPTION_CONFIG, TOKENS_CONFIG, VAT_RATE } from '../constants/config';

export const calculateSubscriptionDiscount = (months: number): number => {
  if (months >= 12) return SUBSCRIPTION_CONFIG.discounts[12];
  if (months >= 6) return SUBSCRIPTION_CONFIG.discounts[6];
  return 0;
};

export const calculateTokensDiscount = (millions: number): number => {
  if (millions >= 20) return TOKENS_CONFIG.discounts[20];
  if (millions >= 10) return TOKENS_CONFIG.discounts[10];
  return 0;
};

export const calculateOrderSummary = (items: CartItem[]): OrderSummary => {
  const subtotalHT = items.reduce((sum, item) => sum + item.totalHT, 0);
  const totalDiscount = items.reduce((sum, item) => {
    const discount = item.discount || 0;
    return sum + (item.totalHT * discount / (1 - discount));
  }, 0);
  const discountedSubtotal = subtotalHT;
  const vat = discountedSubtotal * VAT_RATE;
  const totalTTC = discountedSubtotal + vat;

  return {
    subtotalHT: subtotalHT,
    totalDiscount,
    discountedSubtotal,
    vat,
    totalTTC
  };
};

export const createCartItem = (type: 'subscription' | 'tokens', quantity: number): CartItem => {
  const id = `${type}-${Date.now()}`;

  if (type === 'subscription') {
    const discount = calculateSubscriptionDiscount(quantity);
    const unitPriceHT = SUBSCRIPTION_CONFIG.pricePerMonthHT;
    const grossTotal = unitPriceHT * quantity;
    const totalHT = grossTotal * (1 - discount);

    return {
      id,
      type,
      name: `Abonnement ${quantity} mois`,
      description: `${quantity} mois d'abonnement avec ${(quantity * SUBSCRIPTION_CONFIG.tokensPerMonth / 1000000).toLocaleString()} millions de jetons inclus`,
      quantity,
      unitPriceHT,
      totalHT,
      discount,
      tokensIncluded: quantity * SUBSCRIPTION_CONFIG.tokensPerMonth
    };
  } else {
    const discount = calculateTokensDiscount(quantity);
    const unitPriceHT = TOKENS_CONFIG.pricePerMillionHT;
    const grossTotal = unitPriceHT * quantity;
    const totalHT = grossTotal * (1 - discount);

    return {
      id,
      type,
      name: `${quantity} millions de jetons`,
      description: `Pack de ${quantity} millions de jetons pour utilisation IA`,
      quantity,
      unitPriceHT,
      totalHT,
      discount
    };
  }
};

export const updateCartItem = (item: CartItem, newQuantity: number): CartItem => {
  if (item.type === 'subscription') {
    const discount = calculateSubscriptionDiscount(newQuantity);
    const grossTotal = SUBSCRIPTION_CONFIG.pricePerMonthHT * newQuantity;
    const totalHT = grossTotal * (1 - discount);

    return {
      ...item,
      name: `Abonnement ${newQuantity} mois`,
      description: `${newQuantity} mois d'abonnement avec ${(newQuantity * SUBSCRIPTION_CONFIG.tokensPerMonth / 1000000).toLocaleString()} millions de jetons inclus`,
      quantity: newQuantity,
      totalHT,
      discount,
      tokensIncluded: newQuantity * SUBSCRIPTION_CONFIG.tokensPerMonth
    };
  } else {
    const discount = calculateTokensDiscount(newQuantity);
    const grossTotal = TOKENS_CONFIG.pricePerMillionHT * newQuantity;
    const totalHT = grossTotal * (1 - discount);

    return {
      ...item,
      name: `${newQuantity} millions de jetons`,
      description: `Pack de ${newQuantity} millions de jetons pour utilisation IA`,
      quantity: newQuantity,
      totalHT,
      discount
    };
  }
};

export const createOrder = (
  items: CartItem[],
  paymentMethod: PaymentMethod,
  userInfo: any,
  billingAddress: any
): Order => {
  const orderId = `ORD-${Date.now()}`;
  const summary = calculateOrderSummary(items);
  
  return {
    id: orderId,
    items: [...items],
    summary,
    payment: {
      method: paymentMethod,
      status: paymentMethod === 'bank_transfer' ? 'pending' : 'completed',
      transactionId: `TXN-${orderId}-${Math.random().toString(36).substr(2, 8).toUpperCase()}`
    },
    billingInfo: {
      name: userInfo.name,
      email: userInfo.email,
      phone: userInfo.phone || '',
      address: billingAddress.street,
      city: billingAddress.city,
      postalCode: billingAddress.postalCode,
      country: billingAddress.country
    },
    createdAt: new Date(),
    status: paymentMethod === 'bank_transfer' ? 'pending' : 'paid'
  };
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'paid': return 'text-green-600';
    case 'pending': return 'text-yellow-600';
    case 'overdue': return 'text-red-600';
    default: return 'text-gray-600';
  }
};

export const getFilenameFromPath = (fullPath: string): string => {
  return fullPath.split(/[/\\]/).pop() || fullPath;
};