// Makes the cart count and flash messages available to every view
module.exports = (req, res, next) => {
  const cart = req.session.cart || [];
  res.locals.cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  // Reading a flash message also removes it, so it is shown only once
  res.locals.flash = {
    success: req.flash('success'),
    error: req.flash('error')
  };
  next();
};
