const rupees = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const rupeesExact = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });
const grouped = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

export const formatInr = (value: number) => rupees.format(value);
export const formatInrExact = (value: number) => rupeesExact.format(value);
export const formatNumber = (value: number) => grouped.format(value);

/** 1000000 becomes "₹10 lakh". */
export const formatLakh = (value: number) =>
  value >= 100000 ? `₹${Number((value / 100000).toFixed(2))} lakh` : formatInr(value);
