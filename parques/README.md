# Base de Datos de Parques Nacionales

Aplicación web full-stack para registrar, consultar y administrar parques nacionales.

## Tecnología
Node.js, Express, MongoDB (local), Mongoose, JWT, bcrypt, HTML, CSS, JavaScript clásico (Fetch API + localStorage).

## Estructura del proyecto
```
parques-app/
├── server.js                      # Punto de entrada del servidor
├── config/db.js                   # Conexión a MongoDB
├── models/Usuario.js              # Modelo de usuario (con hash de contraseña)
├── models/ParqueNacional.js       # Modelo de Parque Nacional (esquema solicitado)
├── controllers/authController.js  # Lógica de registro, login y perfil
├── controllers/parqueController.js# Lógica del CRUD de parques
├── middleware/authMiddleware.js   # Verificación de JWT
├── routes/authRoutes.js           # /api/auth/registro, /api/auth/login, /api/auth/perfil
├── routes/parqueRoutes.js         # CRUD de /api/parques
└── public/                        # Frontend (HTML, CSS, JS)
    ├── login.html
    ├── registro.html
    ├── index.html                 # Dashboard (CRUD de parques)
    ├── css/estilos.css
    └── js/ (api.js, login.js, registro.js, index.js)
```

## Esquema principal: Parque nacional
```js
{
  nombre: String,
  pais: String,
  provinciaEstado: String,
  ecosistema: String,
  areaKm2: Number,
  actividades: [String],
  tarifaEntrada: Number,
  visitado: Boolean,
  descripcion: String,
  imagenUrl: String,
  fechaRegistro: Date,
  usuario: ObjectId (referencia al dueño del registro)
}
```

## Instalación

1. Asegúrate de tener **Node.js** y **MongoDB** instalados y corriendo localmente
   (por defecto en `mongodb://127.0.0.1:27017`).

2. Instala las dependencias:
   ```bash
   cd parques-app
   npm install
   ```

3. Copia el archivo de variables de entorno y ajusta lo necesario:
   ```bash
   cp .env.example .env
   ```
   Edita `.env` y cambia `JWT_SECRET` por una clave secreta propia.

4. Inicia el servidor:
   ```bash
   npm start
   ```
   o en modo desarrollo (reinicia automáticamente con nodemon):
   ```bash
   npm run dev
   ```

5. Abre tu navegador en:
   ```
   http://localhost:3000
   ```
   Como no hay sesión aún, serás dirigido a la pantalla de login. Crea una cuenta
   desde "Regístrate aquí" y empieza a registrar parques.

## Rutas de la API

### Autenticación
- `POST /api/auth/registro` — registrar un nuevo usuario
- `POST /api/auth/login` — iniciar sesión y obtener el token JWT
- `GET /api/auth/perfil` — obtener los datos del usuario autenticado (requiere token)

### CRUD de parques (todas requieren token JWT en `Authorization: Bearer TOKEN`)
- `GET /api/parques` — listar parques del usuario. Admite filtros por query string:
  - `?nombre=texto` búsqueda parcial por nombre
  - `?pais=CostaRica` filtrar por país
  - `?visitado=true|false` filtrar por estado de visita
- `GET /api/parques/:id` — obtener un parque por id
- `POST /api/parques` — registrar un nuevo parque
- `PUT /api/parques/:id` — editar un parque existente
- `DELETE /api/parques/:id` — eliminar un parque

## Funcionalidades incluidas

- **Autenticación**: registro y login con contraseñas hasheadas (bcrypt) y sesión
  vía JWT guardado en `localStorage`.
- **Registrar un parque nacional** con todos los campos del esquema (nombre, país,
  provincia/estado, ecosistema, área en km², actividades, tarifa de entrada,
  estado de visita, descripción, imagen).
- **Mostrar los parques en tarjetas**, cada una con imagen, país, ecosistema,
  actividades y si ya fue visitado.
- **Buscar por nombre** en tiempo real.
- **Filtrar por país** mediante un selector dinámico armado con los países ya registrados.
- **Filtrar por visitados / no visitados**.
- **Editar y eliminar registros** existentes.
- Cada usuario **solo ve y administra sus propios registros** (aislados por
  `usuario` en la base de datos).
- **Cierre de sesión** eliminando el token del `localStorage`.

## Notas
- Este proyecto usa MongoDB local. Si prefieres usar MongoDB Atlas, solo
  cambia `MONGO_URI` en el archivo `.env` por tu cadena de conexión.
- El token JWT expira en 7 días; al expirar, la app te regresa automáticamente
  al login.
