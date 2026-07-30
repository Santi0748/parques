// Helper centralizado para llamar a la API usando Fetch
// El token se guarda en localStorage (junto con el usuario)

const API_BASE = '/api';

function getToken() {
  return localStorage.getItem('token');
}

function getUsuario() {
  const data = localStorage.getItem('usuario');
  return data ? JSON.parse(data) : null;
}

function guardarSesion(token, usuario) {
  localStorage.setItem('token', token);
  localStorage.setItem('usuario', JSON.stringify(usuario));
}

function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = 'login.html';
}

// Redirige a login si no hay token (usar en paginas protegidas)
function requerirAutenticacion() {
  if (!getToken()) {
    window.location.href = 'login.html';
  }
}

async function apiFetch(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const respuesta = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  const datos = await respuesta.json().catch(() => ({}));

  if (respuesta.status === 401) {
    // Token invalido o expirado -> forzar login de nuevo
    cerrarSesion();
    throw new Error('Sesión expirada, inicia sesión de nuevo');
  }

  if (!respuesta.ok) {
    throw new Error(datos.mensaje || 'Error en la solicitud');
  }

  return datos;
}
