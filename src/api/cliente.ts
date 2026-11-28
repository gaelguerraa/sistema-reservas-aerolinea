export class ApiError extends Error { constructor(message: string, public status = 0) { super(message) } }
export async function request<T>(path: string, token?: string, options: RequestInit = {}): Promise<T> {
 const base = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/$/, '')
 if (!base) throw new ApiError('Configura EXPO_PUBLIC_API_URL en .env y reinicia Expo.')
 const controller = new AbortController(); const timer = setTimeout(() => controller.abort(), 12000)
 try {
  const response = await fetch(base + path, {...options, signal: controller.signal, headers: {'Accept': 'application/json', 'Content-Type': 'application/json', ...(token ? {Authorization: `Bearer ${token}`} : {}), ...options.headers}})
  const body = await response.json().catch(() => null)
  if (!response.ok) throw new ApiError(response.status === 401 ? (path === '/auth/login' ? 'Correo o contraseña incorrectos.' : 'Sesión no válida o expirada.') : response.status >= 500 ? 'El servicio tuvo un problema.' : body?.error?.mensaje || 'No se pudo completar la solicitud.', response.status)
  if (!body || body.ok !== true || !('data' in body)) throw new ApiError('Respuesta inválida del servicio.')
  return body.data as T
 } catch (error) { if (error instanceof ApiError) throw error; throw new ApiError('No se pudo conectar con el servicio. Revisa la dirección y la red.') } finally { clearTimeout(timer) }
}
