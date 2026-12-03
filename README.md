# Sistema de Reservas de Aerolínea

Proyecto final de la materia **Tópico de Aplicaciones Web** (ITSON, Plan 2023).

Aquí está integrado todo el sistema en la rama `main`: la lógica de dominio, el servicio REST con MySQL, el portal para pasajeros, el panel administrativo y la aplicación móvil. Las ramas por avance (`feat-dominio`, `feat-servicio`, `feat-storefront`, `feat-administracion` y `feat-movil`) siguen en el repositorio como historial de cada entrega.

## Estructura general del proyecto

```text
sistema-reservas-aerolinea/
├── servicio/   Dominio (entidades, reglas y errores), Prisma/MySQL y API REST con Express
├── portal/     Portal web para clientes/pasajeros (React + Vite)
├── panel/      Panel administrativo para personal de la aerolínea (React + Vite)
└── movil/      Aplicación móvil para pasajeros con lectura de QR (Expo + React Native)
```

Cómo se conecta todo:

- `servicio/` guarda las reglas de negocio del dominio (no repetir asiento en el mismo vuelo, validar estados de reserva, liberar asiento al cancelar, etc.) y expone la API en el puerto `3000`.
- `portal/`, `panel/` y `movil/` consumen esa misma API y comparten la misma base de datos MySQL. Si un pasajero reserva en el portal y luego cancela desde el teléfono, el cambio se refleja al instante tanto en el portal como en el panel de administración.

## Tecnologías utilizadas

- **Dominio y backend (`servicio/`):** Node.js, TypeScript, Express 5, Prisma 7, MySQL 8, Zod, JWT (`jsonwebtoken`), `bcryptjs`, `express-rate-limit` y Swagger UI.
- **Portal web (`portal/`):** React 19, TypeScript, Vite, React Router, Axios, Vitest y Playwright.
- **Panel administrativo (`panel/`):** React 19, TypeScript, Vite, React Router, Axios y Vitest.
- **Aplicación móvil (`movil/`):** Expo SDK 54, React Native, Expo Router, TypeScript, `expo-camera` (escaneo de códigos QR) y `expo-secure-store` (almacenamiento seguro del token).

## Requisitos previos

- **Node.js** versión 22.12 o superior (probado en Node 22 y 24) y npm.
- **MySQL 8** instalado en la máquina, o **Docker Desktop** para levantarlo con el `compose.yml` que ya viene en `servicio/`.
- **Git**.
- Para probar la app móvil en un teléfono físico: estar en la misma red Wi-Fi que la computadora y tener **Expo Go** compatible con SDK 54 o instalar el APK generado con EAS.

## Configuración del entorno de desarrollo

### 1. Clonar el repositorio

```bash
git clone https://github.com/gaelguerraa/sistema-reservas-aerolinea.git
cd sistema-reservas-aerolinea
git checkout main
```

### 2. Configurar el backend y la base de datos (`servicio/`)

```bash
cd servicio
npm install
npm run preparar
```

El script `npm run preparar` genera un archivo `.env` local (no se sube a Git) con claves nuevas y ya deja `CORS_ORIGIN=http://localhost:5173,http://localhost:5174` para que puedan conectarse el portal y el panel al mismo tiempo. Si prefieres configurarlo a mano, copia `.env.example` a `.env` y ajusta `DATABASE_URL` y las demás variables.

Si usas Docker para MySQL (en `compose.yml` corre en el puerto `3307`):

```bash
docker compose up -d
```

Después aplica las migraciones y carga los datos iniciales:

```bash
npm run prisma:generate
npm run migrate:deploy
npm run seed
```

### 3. Configurar el portal (`portal/`)

```bash
cd portal
npm install
```

Copia `.env.example` a `.env.local` y verifica que apunte al backend:

```env
VITE_API_URL=http://localhost:3000
VITE_USE_MOCKS=false
```

### 4. Configurar el panel administrativo (`panel/`)

```bash
cd panel
npm install
```

Copia `.env.example` a `.env.local`:

```env
VITE_API_URL=http://localhost:3000
VITE_USE_FIXTURES=false
```

### 5. Configurar la aplicación móvil (`movil/`)

```bash
cd movil
npm install
```

Copia `.env.example` a `.env` y cambia `EXPO_PUBLIC_API_URL` por la dirección IP de tu computadora en la red local (no uses `localhost` porque en el celular `localhost` apunta al propio teléfono):

```env
EXPO_PUBLIC_API_URL=http://192.168.1.100:3000
```

Antes de probar la app en el teléfono, abre `http://<TU_IP>:3000/salud` desde el navegador del celular para comprobar que sí llega al backend (si no responde, revisa el firewall de Windows para el puerto 3000).

## Cómo ejecutar cada parte

Para correr todo el sistema en la demostración se abren 4 terminales (una por carpeta):

1. **Backend (`servicio/`):**
   ```bash
   cd servicio
   npm run dev
   ```
   Queda en `http://localhost:3000` y la documentación Swagger en `http://localhost:3000/docs`.

2. **Portal del cliente (`portal/`):**
   ```bash
   cd portal
   npm run dev -- --port 5173
   ```
   Queda en `http://localhost:5173`. (Si solo se quiere ver en modo demo sin backend, usar `npm run dev:demo`).

3. **Panel administrativo (`panel/`):**
   ```bash
   cd panel
   npm run dev -- --port 5174
   ```
   Queda en `http://localhost:5174`.

4. **Aplicación móvil (`movil/`):**
   ```bash
   cd movil
   npm start
   ```
   Escanea el QR de Expo desde tu teléfono o corre el APK instalado.

## Cómo generar el APK instalable (`movil/`)

El archivo `movil/eas.json` ya trae configurado el perfil `preview` para compilar un APK instalable en Android. Con una cuenta de Expo:

```bash
cd movil
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
```

Al terminar, EAS te da el enlace para descargar e instalar el `.apk` en un teléfono Android. Las llaves de firma las maneja EAS o de forma local fuera del repositorio; nunca se suben archivos `.jks`, `.keystore` ni contraseñas.

## Credenciales de prueba

Cuando ejecutas `npm run seed` en `servicio/`, se crean dos usuarios usando los correos y contraseñas definidos en tu `servicio/.env`:

- **Administrador (para `panel/`):** `SEED_ADMIN_EMAIL` (por defecto `admin@ejemplo.com`) y la contraseña que quedó en `SEED_ADMIN_PASSWORD` dentro de `servicio/.env`.
- **Cliente / Pasajero (para `portal/` y `movil/`):** `SEED_CLIENT_EMAIL` (por defecto `cliente@ejemplo.com`) y la contraseña que quedó en `SEED_CLIENT_PASSWORD` dentro de `servicio/.env`.

Si abres el portal en modo demo (`npm run dev:demo` dentro de `portal/`), las cuentas locales de ejemplo son `cliente@ejemplo.com` / `Cliente123` y `sinreservas@ejemplo.com` / `Cliente123`.

## Pruebas rápidas

- **Servicio:** dentro de `servicio/`, ejecutar `npm test` y `npm run build`.
- **Portal:** dentro de `portal/`, ejecutar `npm run typecheck`, `npm test` y `npm run build`.
- **Panel:** dentro de `panel/`, ejecutar `npm run typecheck`, `npm test` y `npm run build`.
- **Móvil:** dentro de `movil/`, ejecutar `npm run typecheck` y `npm run test:contrato` (requiere tener instaladas las dependencias de `servicio/`).
