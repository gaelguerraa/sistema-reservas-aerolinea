export interface Usuario { id: string; email: string; rol: 'ADMIN' | 'CLIENTE'; pasajeroId: string | null }
export interface Reserva { id: string; vueloId: string; asientoId: string; pasajeroId: string; estado: 'PENDIENTE' | 'CONFIRMADA' | 'CANCELADA' | 'COMPLETADA'; fechaCreacion: string }
export interface Vuelo { id: string; origen: string; destino: string; fecha: string; hora: string; asientos?: {id:string; numero:string}[] }
