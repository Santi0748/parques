const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

function generarToken(usuarioId) {
  return jwt.sign({ id: usuarioId }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// POST /api/auth/registro
async function registrar(req, res) {
  try {
    const { nombre, correo, clave } = req.body;

    if (!nombre || !correo || !clave) {
      return res.status(400).json({ mensaje: 'Nombre, correo y contraseña son obligatorios' });
    }
    if (clave.length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const existente = await Usuario.findOne({ correo: correo.toLowerCase() });
    if (existente) {
      return res.status(400).json({ mensaje: 'Ese correo ya está registrado' });
    }

    const nuevoUsuario = new Usuario({ nombre, correo, clave });
    await nuevoUsuario.save();

    const token = generarToken(nuevoUsuario._id);
    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      token,
      usuario: { id: nuevoUsuario._id, nombre: nuevoUsuario.nombre, correo: nuevoUsuario.correo }
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error del servidor', error: error.message });
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { correo, clave } = req.body;

    if (!correo || !clave) {
      return res.status(400).json({ mensaje: 'Correo y contraseña son obligatorios' });
    }

    const usuario = await Usuario.findOne({ correo: correo.toLowerCase() });
    if (!usuario) {
      return res.status(400).json({ mensaje: 'Credenciales incorrectas' });
    }

    const claveValida = await usuario.compararClave(clave);
    if (!claveValida) {
      return res.status(400).json({ mensaje: 'Credenciales incorrectas' });
    }

    const token = generarToken(usuario._id);
    res.json({
      mensaje: 'Login exitoso',
      token,
      usuario: { id: usuario._id, nombre: usuario.nombre, correo: usuario.correo }
    });
  } catch (error) {
    res.status(500).json({ mensaje: 'Error del servidor', error: error.message });
  }
}

// GET /api/auth/perfil
async function perfil(req, res) {
  try {
    const usuario = await Usuario.findById(req.userId).select('-clave');
    if (!usuario) return res.status(404).json({ mensaje: 'Usuario no encontrado' });
    res.json(usuario);
  } catch (error) {
    res.status(500).json({ mensaje: 'Error del servidor', error: error.message });
  }
}

module.exports = { registrar, login, perfil };
