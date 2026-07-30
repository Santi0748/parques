const ParqueNacional = require('../models/ParqueNacional');

// GET /api/parques -> lista, con filtros opcionales ?nombre=..&pais=..&visitado=true/false
async function obtenerParques(req, res) {
  try {
    const { nombre, pais, visitado } = req.query;
    const filtro = { usuario: req.userId };

    if (nombre) {
      filtro.nombre = new RegExp(nombre, 'i');
    }
    if (pais) {
      filtro.pais = new RegExp(`^${pais}$`, 'i');
    }
    if (visitado !== undefined && visitado !== '') {
      filtro.visitado = visitado === 'true';
    }

    const parques = await ParqueNacional.find(filtro).sort({ nombre: 1 });
    res.json(parques);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener los parques', error: error.message });
  }
}

// GET /api/parques/:id -> un solo registro
async function obtenerParquePorId(req, res) {
  try {
    const parque = await ParqueNacional.findOne({ _id: req.params.id, usuario: req.userId });
    if (!parque) return res.status(404).json({ mensaje: 'Parque no encontrado' });
    res.json(parque);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al obtener el parque', error: error.message });
  }
}

// POST /api/parques -> registrar uno nuevo
async function crearParque(req, res) {
  try {
    const nuevoParque = new ParqueNacional({ ...req.body, usuario: req.userId });
    await nuevoParque.save();
    res.status(201).json(nuevoParque);
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al crear el parque', error: error.message });
  }
}

// PUT /api/parques/:id -> editar registro completo
async function actualizarParque(req, res) {
  try {
    const parque = await ParqueNacional.findOneAndUpdate(
      { _id: req.params.id, usuario: req.userId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!parque) return res.status(404).json({ mensaje: 'Parque no encontrado' });
    res.json(parque);
  } catch (error) {
    res.status(400).json({ mensaje: 'Error al actualizar el parque', error: error.message });
  }
}

// DELETE /api/parques/:id -> eliminar registro
async function eliminarParque(req, res) {
  try {
    const parque = await ParqueNacional.findOneAndDelete({ _id: req.params.id, usuario: req.userId });
    if (!parque) return res.status(404).json({ mensaje: 'Parque no encontrado' });
    res.json({ mensaje: 'Parque eliminado correctamente' });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error al eliminar el parque', error: error.message });
  }
}

module.exports = {
  obtenerParques,
  obtenerParquePorId,
  crearParque,
  actualizarParque,
  eliminarParque
};
