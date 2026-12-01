import {createContext, useContext, useEffect, useState, type ReactNode} from 'react'
import * as SecureStore from 'expo-secure-store'
import {login, obtenerUsuario} from '../api/auth'
import {ApiError} from '../api/cliente'
import type {Usuario} from '../types/api'
type Session = {token:string|null; usuario:Usuario|null; cargando:boolean; entrar:(email:string,password:string)=>Promise<void>; salir:()=>Promise<void>}
const Context = createContext<Session|null>(null)
const KEY = 'aerolinea_token'
export function SessionProvider({children}:{children:ReactNode}) {
 const [token,setToken]=useState<string|null>(null); const [usuario,setUsuario]=useState<Usuario|null>(null); const [cargando,setCargando]=useState(true)
 useEffect(()=>{let activo=true; (async()=>{try {const saved=await SecureStore.getItemAsync(KEY); if(saved) {try {const user=await obtenerUsuario(saved); if(activo){setToken(saved);setUsuario(user)}} catch(e){if(e instanceof ApiError && e.status===401) await SecureStore.deleteItemAsync(KEY)}}} catch {} finally {if(activo)setCargando(false)}})(); return ()=>{activo=false}},[])
 async function entrar(email:string,password:string){const result=await login(email,password); await SecureStore.setItemAsync(KEY,result.accessToken); setToken(result.accessToken);setUsuario(result.usuario)}
 async function salir(){try {await SecureStore.deleteItemAsync(KEY)} finally {setToken(null);setUsuario(null)}}
 return <Context.Provider value={{token,usuario,cargando,entrar,salir}}>{children}</Context.Provider>
}
export function useSession(){const value=useContext(Context); if(!value) throw new Error('Falta SessionProvider'); return value}
