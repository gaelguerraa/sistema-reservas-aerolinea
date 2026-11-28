# Aerolínea móvil

Aplicación Expo y React Native para iniciar sesión, consultar y cancelar reservas del pasajero y abrirlas con código QR o identificador manual. Utiliza la API existente, que conserva la autorización y las reglas de negocio.

## Instalación y ejecución

Requiere Node.js compatible con Expo SDK 54, npm, el servicio de la rama `feat-servicio` y un teléfono. En esta carpeta:

```powershell
npm install
npx expo install --fix
Copy-Item .env.example .env
npm start
```

Edita `.env` y cambia `EXPO_PUBLIC_API_URL` por la dirección accesible del backend, por ejemplo `http://192.168.1.25:3000`. En un teléfono físico, localhost apunta al propio teléfono. Comprueba que el teléfono puede abrir `http://IP:3000/salud`, usa la misma red, revisa firewall y levanta el servicio con datos de prueba. No pongas secretos en variables EXPO_PUBLIC: se incluyen en la aplicación.

La configuración Android permite HTTP sin cifrar para pruebas locales: usa solo cuentas de prueba y una red confiable. Antes de distribución real, usa HTTPS y desactiva `usesCleartextTraffic`. Cambios de configuración nativa requieren recompilar el APK.

Inicia sesión con una cuenta CLIENTE vinculada a un pasajero. La app consulta `/auth/login`, `/auth/me`, `/pasajeros/:id/reservas`, `/reservas/:id`, `/vuelos/:id` y `PATCH /reservas/:id`. El QR contiene únicamente el identificador de una reserva existente; el servicio verifica su propiedad. Si no hay cámara o se deniega el permiso, introduce el identificador manualmente o vuelve a la lista.

## APK

Con cuenta de Expo y EAS CLI: `npx eas-cli@latest build:configure`, seguido de `npx eas-cli@latest build --platform android --profile preview`. El perfil `preview` solicita un APK instalable. Gestiona la firma fuera del repositorio y nunca subas llaves ni contraseñas.

## Estado de verificación

La prueba `npm run test:contrato` pasó usando el cliente móvil y los controladores reales de Express, autenticación JWT y dominio, con datos aislados en memoria y transporte dentro del proceso. Verifica login, contraseña incorrecta, lista vacía, creación con el contrato del portal, consulta/cancelación móvil, agenda/detalle de administrador, rechazo de acceso ajeno, token inválido, fecha inválida y cancelación repetida. No verifica red, MySQL, interfaces nativas ni cámara.

El backend remoto de `feat-servicio` ya incluye los listados administrativos `GET /reservas` y `GET /pasajeros`, incorporados en `9511e4d`. Se conservó esa implementación del equipo. Las pruebas usan una carpeta hermana llamada `servicio-worktree` con esa rama y sus dependencias instaladas.

Para probar HTTP real ejecuta `npm run test:integracion`. El entorno de creación impide conexiones locales (EACCES) y acceso al registro npm (ENOTFOUND), por lo que no se pudieron verificar instalación de dependencias Expo, compilación móvil, APK ni teléfono. Antes de entregar, verificar conexión a API/MySQL real, permisos, QR y áreas seguras en un teléfono real. Expo SDK 54 necesita una versión compatible de Expo Go o un build propio.
