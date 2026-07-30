// Si ya hay sesión activa, ir directo al dashboard
if (getToken()) {
  window.location.href = 'index.html';
}

const formRegistro = document.getElementById('form-registro');
const mensajeError = document.getElementById('mensaje-error');

formRegistro.addEventListener('submit', async (e) => {
  e.preventDefault();
  mensajeError.textContent = '';

  const nombre = document.getElementById('nombre').value.trim();
  const correo = document.getElementById('correo').value.trim();
  const clave = document.getElementById('clave').value;

  try {
    const datos = await apiFetch('/auth/registro', {
      method: 'POST',
      body: JSON.stringify({ nombre, correo, clave })
    });
    guardarSesion(datos.token, datos.usuario);
    window.location.href = 'index.html';
  } catch (error) {
    mensajeError.textContent = error.message;
  }
});
