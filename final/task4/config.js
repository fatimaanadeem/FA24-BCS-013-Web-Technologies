// Numbers from roll number 013
const N = 13;

module.exports = {
  N,
  P: (N % 5) + 8,   // products to seed = 11
  Q: (N % 5) + 3,   // largest quantity of one product in a cart = 6
  T: N * 100        // free shipping from Rs. 1300
};
