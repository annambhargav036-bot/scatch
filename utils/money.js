// discount is a flat rupee amount taken off the price
const finalPrice = (p) => Math.max(p.price - (p.discount || 0), 0);

// Skips items whose product has since been deleted
const cartTotal = (cart) =>
    cart.filter((i) => i.product).reduce((sum, i) => sum + finalPrice(i.product) * i.quantity, 0);

module.exports = { finalPrice, cartTotal };
