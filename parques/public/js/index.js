requerirAutenticacion();

const usuario = getUsuario();
document.getElementById('usuario-actual').textContent = usuario ? `👤 ${usuario.nombre}` : '';
document.getElementById('btn-logout').addEventListener('click', cerrarSesion);

const form = document.getElementById('form-parque');
const formTitulo = document.getElementById('form-titulo');
const btnGuardar = document.getElementById('btn-guardar');
const btnCancelar = document.getElementById('btn-cancelar');
const listaDiv = document.getElementById('lista-parques');
const sinResultados = document.getElementById('sin-resultados');

const inputBuscarNombre = document.getElementById('buscar-nombre');
const selectFiltroPais = document.getElementById('filtro-pais');
const selectFiltroVisitado = document.getElementById('filtro-visitado');

let parquesCache = []; // usados para armar la lista de países disponible y para editar

// ---------- Cargar y renderizar lista ----------
async function cargarParques() {
  const params = new URLSearchParams();
  if (inputBuscarNombre.value.trim()) params.append('nombre', inputBuscarNombre.value.trim());
  if (selectFiltroPais.value) params.append('pais', selectFiltroPais.value);
  if (selectFiltroVisitado.value) params.append('visitado', selectFiltroVisitado.value);

  try {
    const parques = await apiFetch(`/parques?${params.toString()}`);
    parquesCache = parques;
    renderizarTarjetas(parques);
    actualizarFiltroPaises(parques);
  } catch (error) {
    alert(error.message);
  }
}

function renderizarTarjetas(parques) {
  listaDiv.innerHTML = '';

  if (parques.length === 0) {
    sinResultados.style.display = 'block';
    return;
  }
  sinResultados.style.display = 'none';

  parques.forEach((p) => {
    const tarjeta = document.createElement('div');
    tarjeta.className = 'tarjeta';

    const imagen = p.imagenUrl
      ? `<img src="${p.imagenUrl}" alt="${p.nombre}" onerror="this.style.display='none'">`
      : '';

    const actividadesBadges = (p.actividades || [])
      .map((a) => `<span class="badge">${a}</span>`)
      .join('');

    tarjeta.innerHTML = `
      ${imagen}
      <h3>${p.nombre}</h3>
      <div class="pais">📍 ${p.pais}${p.provinciaEstado ? ' · ' + p.provinciaEstado : ''}</div>
      <div class="badges">
        ${p.ecosistema ? `<span class="badge">${p.ecosistema}</span>` : ''}
        <span class="badge ${p.visitado ? 'badge-visitado' : 'badge-pendiente'}">
          ${p.visitado ? 'Visitado' : 'No visitado'}
        </span>
      </div>
      <div class="badges">${actividadesBadges}</div>
      <div>Área: ${p.areaKm2 ?? 0} km² · Entrada: $${p.tarifaEntrada ?? 0}</div>
      ${p.descripcion ? `<div class="descripcion">${p.descripcion}</div>` : ''}
      <div class="tarjeta-botones">
        <button class="btn-editar" data-id="${p._id}">Editar</button>
        <button class="btn-eliminar" data-id="${p._id}">Eliminar</button>
      </div>
    `;

    listaDiv.appendChild(tarjeta);
  });

  // Listeners de editar
  listaDiv.querySelectorAll('.btn-editar').forEach((btn) => {
    btn.addEventListener('click', () => cargarEnFormulario(btn.dataset.id));
  });

  // Listeners de eliminar
  listaDiv.querySelectorAll('.btn-eliminar').forEach((btn) => {
    btn.addEventListener('click', () => eliminarParque(btn.dataset.id));
  });
}

// Arma dinámicamente las opciones del filtro de país según lo registrado
function actualizarFiltroPaises(parques) {
  const paises = new Set();
  parques.forEach((p) => {
    if (p.pais) paises.add(p.pais);
  });

  const valorActual = selectFiltroPais.value;
  selectFiltroPais.innerHTML = '<option value="">Todos los países</option>';
  Array.from(paises).sort().forEach((pais) => {
    const opt = document.createElement('option');
    opt.value = pais;
    opt.textContent = pais;
    selectFiltroPais.appendChild(opt);
  });
  selectFiltroPais.value = valorActual;
}

// ---------- Crear / Editar ----------
function limpiarFormulario() {
  form.reset();
  document.getElementById('parque-id').value = '';
  formTitulo.textContent = 'Registrar parque';
  btnGuardar.textContent = 'Guardar';
  btnCancelar.style.display = 'none';
}

function cargarEnFormulario(id) {
  const p = parquesCache.find((x) => x._id === id);
  if (!p) return;

  document.getElementById('parque-id').value = p._id;
  document.getElementById('nombre').value = p.nombre;
  document.getElementById('pais').value = p.pais;
  document.getElementById('provinciaEstado').value = p.provinciaEstado || '';
  document.getElementById('ecosistema').value = p.ecosistema || '';
  document.getElementById('areaKm2').value = p.areaKm2 || 0;
  document.getElementById('actividades').value = (p.actividades || []).join(', ');
  document.getElementById('tarifaEntrada').value = p.tarifaEntrada || 0;
  document.getElementById('visitado').checked = !!p.visitado;
  document.getElementById('descripcion').value = p.descripcion || '';
  document.getElementById('imagenUrl').value = p.imagenUrl || '';

  formTitulo.textContent = `Editando: ${p.nombre}`;
  btnGuardar.textContent = 'Actualizar';
  btnCancelar.style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

btnCancelar.addEventListener('click', limpiarFormulario);

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  const id = document.getElementById('parque-id').value;
  const actividadesTexto = document.getElementById('actividades').value.trim();

  const payload = {
    nombre: document.getElementById('nombre').value.trim(),
    pais: document.getElementById('pais').value.trim(),
    provinciaEstado: document.getElementById('provinciaEstado').value.trim(),
    ecosistema: document.getElementById('ecosistema').value.trim(),
    areaKm2: Number(document.getElementById('areaKm2').value) || 0,
    actividades: actividadesTexto ? actividadesTexto.split(',').map((a) => a.trim()).filter(Boolean) : [],
    tarifaEntrada: Number(document.getElementById('tarifaEntrada').value) || 0,
    visitado: document.getElementById('visitado').checked,
    descripcion: document.getElementById('descripcion').value.trim(),
    imagenUrl: document.getElementById('imagenUrl').value.trim()
  };

  try {
    if (id) {
      await apiFetch(`/parques/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } else {
      await apiFetch('/parques', { method: 'POST', body: JSON.stringify(payload) });
    }
    limpiarFormulario();
    cargarParques();
  } catch (error) {
    alert(error.message);
  }
});

// ---------- Eliminar ----------
async function eliminarParque(id) {
  if (!confirm('¿Seguro que deseas eliminar este parque nacional?')) return;
  try {
    await apiFetch(`/parques/${id}`, { method: 'DELETE' });
    cargarParques();
  } catch (error) {
    alert(error.message);
  }
}

// ---------- Filtros en vivo ----------
let debounceTimer;
inputBuscarNombre.addEventListener('input', () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(cargarParques, 300);
});
selectFiltroPais.addEventListener('change', cargarParques);
selectFiltroVisitado.addEventListener('change', cargarParques);

// ---------- Inicio ----------
cargarParques();
