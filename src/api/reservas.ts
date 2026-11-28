import { request } from './cliente'
import type { Reserva, Vuelo } from '../types/api'
export const listarReservas = (id: string, token: string) => request<Reserva[]>(`/pasajeros/${encodeURIComponent(id)}/reservas`, token)
export const obtenerReserva = (id: string, token: string) => request<Reserva>(`/reservas/${encodeURIComponent(id)}`, token)
export const cancelarReserva = (id: string, token: string) => request<Reserva>(`/reservas/${encodeURIComponent(id)}`, token, {method:'PATCH',body:JSON.stringify({estado:'CANCELADA'})})
export const obtenerVuelo = (id: string) => request<Vuelo>(`/vuelos/${encodeURIComponent(id)}`)
