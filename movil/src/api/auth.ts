import { request } from './cliente'
import type { Usuario } from '../types/api'
export const login = (email: string, password: string) => request<{accessToken: string; usuario: Usuario}>('/auth/login', undefined, {method: 'POST', body: JSON.stringify({email, password})})
export const obtenerUsuario = (token: string) => request<Usuario>('/auth/me', token)
