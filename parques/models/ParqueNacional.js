const mongoose = require('mongoose');

const parqueSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  pais: {
    type: String,
    required: true,
    trim: true
  },
  provinciaEstado: {
    type: String,
    default: '',
    trim: true
  },
  ecosistema: {
    type: String,
    default: '',
    trim: true
  },
  areaKm2: {
    type: Number,
    default: 0
  },
  actividades: {
    type: [String],
    default: []
  },
  tarifaEntrada: {
    type: Number,
    default: 0
  },
  visitado: {
    type: Boolean,
    default: false
  },
  descripcion: {
    type: String,
    default: ''
  },
  imagenUrl: {
    type: String,
    default: ''
  },
  fechaRegistro: {
    type: Date,
    default: Date.now
  },
  // Referencia al usuario dueño de este registro
  usuario: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Usuario',
    required: true
  }
});

module.exports = mongoose.model('ParqueNacional', parqueSchema);
