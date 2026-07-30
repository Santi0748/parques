const express = require('express');
const parqueController = require('../controllers/parqueController');
const protegerRuta = require('../middleware/authMiddleware');

const router = express.Router();

// Todas las rutas de este archivo requieren estar autenticado
router.use(protegerRuta);

router.get('/', parqueController.obtenerParques);
router.get('/:id', parqueController.obtenerParquePorId);
router.post('/', parqueController.crearParque);
router.put('/:id', parqueController.actualizarParque);
router.delete('/:id', parqueController.eliminarParque);

module.exports = router;
