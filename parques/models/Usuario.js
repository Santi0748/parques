const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const usuarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  correo: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  clave: {
    type: String,
    required: true
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  }
});

// Cifrar la clave antes de guardar
usuarioSchema.pre('save', async function (next) {
  if (!this.isModified('clave')) return next();
  const salt = await bcrypt.genSalt(10);
  this.clave = await bcrypt.hash(this.clave, salt);
  next();
});

// Comparar clave ingresada contra la clave cifrada
usuarioSchema.methods.compararClave = async function (claveIngresada) {
  return bcrypt.compare(claveIngresada, this.clave);
};

module.exports = mongoose.model('Usuario', usuarioSchema);
