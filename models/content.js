const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ContentSchema = new Schema({
  author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['blog', 'job'], required: true },
  title: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Content', ContentSchema);