const { Schema, model } = require('mongoose');

exports.Product = model('Product', new Schema({
  id: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  price: { type: Number, required: true, min: 0 },
  image: String,
  description: String
}));

exports.User = model('User', new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  passwordHash: { type: String, required: true }
}, { timestamps: true }));

exports.Order = model('Order', new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{ productId: Number, name: String, price: Number, quantity: Number }],
  total: Number,
  shipping: { name: String, email: String, phone: String, address: String }
}, { timestamps: true }));
