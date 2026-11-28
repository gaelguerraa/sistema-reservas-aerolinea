import assert from 'node:assert/strict'
import { randomBytes } from 'node:crypto'
import bcrypt from '../../servicio-worktree/node_modules/bcryptjs'
import { crearApp } from '../../servicio-worktree/src/http/app'
import { crearSeguridad } from '../../servicio-worktree/src/http/seguridad'
import { ReservaRepositorioEnMemoria } from '../../servicio-worktree/src/infraestructura/ReservaRepositorioEnMemoria'
import { UsuarioRepositorioEnMemoria } from '../../servicio-worktree/src/infraestructura/UsuarioRepositorioEnMemoria'
import { AutenticacionService } from '../../servicio-worktree/src/seguridad/AutenticacionService'
import { ReservaService } from '../../servicio-worktree/src/servicios/ReservaService'
import { CatalogoService } from '../../servicio-worktree/src/aplicacion/CatalogoService'
import { Pasajero } from '../../servicio-worktree/src/entities/Pasajero'
import { Vuelo } from '../../servicio-worktree/src/entities/Vuelo'
import { Asiento } from '../../servicio-worktree/src/entities/Asiento'
import { ClaseAsiento } from '../../servicio-worktree/src/entities/enums'
import { login, obtenerUsuario } from '../src/api/auth'
import { listarReservas, obtenerReserva, obtenerVuelo, cancelarReserva } from '../src/api/reservas'
import { request, ApiError } from '../src/api/cliente'
import { transporteLocal } from './transporte-local'

async function main() {
 const repo = new ReservaRepositorioEnMemoria()
 await repo.guardarPasajero(new Pasajero('P1','Cliente Uno','uno@example.com'))
 await repo.guardarPasajero(new Pasajero('P2','Cliente Dos','dos@example.com'))
 await repo.guardarVuelo(new Vuelo('V1','Hermosillo','CDMX',new Date('2027-01-10T00:00:00Z'),'10:00',[new Asiento('V1-1A','V1','1A',ClaseAsiento.ECONOMICA)]))
 const password = randomBytes(24).toString('hex') + 'Aa1!'
 const hash = await bcrypt.hash(password,4)
 const usuarios = new UsuarioRepositorioEnMemoria(repo,[
  {id:'U1',email:'uno@example.com',passwordHash:hash,rol:'CLIENTE',activo:true,pasajeroId:'P1'},
  {id:'U2',email:'dos@example.com',passwordHash:hash,rol:'CLIENTE',activo:true,pasajeroId:'P2'},
  {id:'A1',email:'admin@example.com',passwordHash:hash,rol:'ADMIN',activo:true,pasajeroId:null}
 ])
 const auth = new AutenticacionService(usuarios,{secreto:randomBytes(48).toString('hex'),duracionSegundos:900})
 const reservas = new ReservaService(repo)
 const app = crearApp({persistencia:'memoria',reservas,catalogo:new CatalogoService(repo,reservas),auth,seguridad:crearSeguridad(auth),cerrar:async()=>{}},['http://localhost:5173'])
 const local = process.argv.includes('--sin-red')
 const originalFetch = globalThis.fetch
 const server = local ? null : app.listen(0,'127.0.0.1')
 if (server) await new Promise<void>((resolve,reject)=>{server.once('listening',resolve);server.once('error',reject)})
 if (local) globalThis.fetch = transporteLocal(app)
 try {
  const address=server?.address();
  process.env.EXPO_PUBLIC_API_URL = address && typeof address !== 'string' ? `http://127.0.0.1:${address.port}` : 'http://prueba.local'
  const cliente = await login('uno@example.com',password)
  await assert.rejects(()=>login('uno@example.com','incorrecta'),(e:unknown)=>e instanceof ApiError && e.status===401)
  const otro = await login('dos@example.com',password)
  assert.deepEqual(await listarReservas('P2',otro.accessToken),[])
  const admin = await login('admin@example.com',password)
  assert.equal((await obtenerUsuario(cliente.accessToken)).pasajeroId,'P1')
  // La petición de creación es la misma que usa el portal.
  const creada = await request<{id:string}>('/reservas',cliente.accessToken,{method:'POST',body:JSON.stringify({pasajeroId:'P1',vueloId:'V1',asientoId:'V1-1A'})})
  assert.equal((await listarReservas('P1',cliente.accessToken))[0].id,creada.id)
  assert.equal((await obtenerVuelo('V1')).origen,'Hermosillo')
  assert.equal((await obtenerReserva(creada.id,cliente.accessToken)).estado,'PENDIENTE')
  await assert.rejects(()=>obtenerReserva(creada.id,otro.accessToken),(e:unknown)=>e instanceof ApiError && e.status===403)
  // El panel usa esta misma ruta de detalle con credenciales de administrador.
  assert.equal((await obtenerReserva(creada.id,admin.accessToken)).estado,'PENDIENTE')
  assert.equal((await cancelarReserva(creada.id,cliente.accessToken)).estado,'CANCELADA')
  assert.equal((await listarReservas('P1',cliente.accessToken))[0].estado,'CANCELADA')
  assert.equal((await obtenerReserva(creada.id,admin.accessToken)).estado,'CANCELADA')
  await assert.rejects(()=>cancelarReserva(creada.id,cliente.accessToken),(e:unknown)=>e instanceof ApiError && e.status===409)
  const agenda = await request<{id:string; estado:string}[]>('/reservas?desde=2027-01-01&hasta=2027-01-31',admin.accessToken)
  assert.equal(agenda[0].id,creada.id)
  assert.equal(agenda[0].estado,'CANCELADA')
  assert.equal((await request<unknown[]>('/pasajeros',admin.accessToken)).length,2)
  await assert.rejects(()=>request('/reservas',cliente.accessToken),(e:unknown)=>e instanceof ApiError && e.status===403)
  await assert.rejects(()=>request('/reservas?desde=2027-02-30',admin.accessToken),(e:unknown)=>e instanceof ApiError && e.status===400)
  await assert.rejects(()=>obtenerReserva(creada.id,'token-invalido'),(e:unknown)=>e instanceof ApiError && e.status===401)
  console.log('Correcto: login, creación web, consulta y cancelación móvil, detalle admin y permisos.')
 } finally { globalThis.fetch = originalFetch; if (server) await new Promise<void>((resolve,reject)=>server.close(e=>e?reject(e):resolve())) }
}
main().catch(e=>{console.error(e);process.exitCode=1})
