# Contrato de integración móvil
La app de feat-movil consume el mismo servicio y la misma base de datos del portal y panel.

## Rutas
- POST /auth/login: {email, password} -> {accessToken, tokenType, expiresIn, usuario}.
- GET /auth/me: recupera el usuario, incluyendo pasajeroId.
- GET /pasajeros/:id/reservas: historial del pasajero autenticado.
- GET /reservas/:id: consulta autorizada; ADMIN puede consultar cualquier reserva.
- PATCH /reservas/:id con {estado: "CANCELADA"}: aplica las reglas del dominio y libera el asiento.
- GET /vuelos/:id: información del vuelo.
- GET /reservas: agenda de ADMIN con filtros desde, hasta, vueloId, pasajeroId y estado.
- GET /pasajeros: listado de ADMIN; q permite buscar.

Todos los resultados exitosos usan {ok:true,data}; los errores usan {ok:false,error:{codigo,mensaje}}.
La reserva cancelada desde móvil debe aparecer cancelada al actualizar portal y agenda administrativa.
Los listados administrativos y el campo activo de vuelos ya fueron implementados en 9511e4d; se conserva esa implementación.

## Dispositivo
Configurar EXPO_PUBLIC_API_URL en móvil con una dirección accesible desde el teléfono. localhost es el propio teléfono. Probar GET /salud desde el aparato, revisar firewall y HTTPS o HTTP de desarrollo.
Usar cuenta CLIENTE vinculada a pasajero. El QR contiene solo el identificador de la reserva; la API aplica el control de propiedad.

## Verificación disponible
La prueba del cliente móvil contra Express dentro del proceso pasó con repositorio en memoria en la versión local de integración. Comprueba creación, consulta, cancelación y permisos. Esa prueba no acredita conectividad de red, MySQL, cámara ni APK. La versión remota más reciente debe comprobarse con el mismo recorrido antes de la entrega.
