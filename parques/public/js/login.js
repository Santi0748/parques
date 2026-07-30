// Si ya hay sesión activa, ir directo al dashboard
if (getToken()) {
  window.location.href = 'index.html';
}

const formLogin = document.getElementById('form-login');
const mensajeError = document.getElementById('mensaje-error');

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();
  mensajeError.textContent = '';

  const correo = document.getElementById('correo').value.trim();
  const clave = document.getElementById('clave').value;

  try {
    const datos = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ correo, clave })
    });
    guardarSesion(datos.token, datos.usuario);
    window.location.href = 'index.html';
  } catch (error) {
    mensajeError.textContent = error.message;
  }
});
