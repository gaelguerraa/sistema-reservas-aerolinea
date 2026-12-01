import {useCallback,useState} from 'react'
import {Redirect, router, useFocusEffect} from 'expo-router'
import {ActivityIndicator, Pressable, ScrollView, Text, TextInput, View} from 'react-native'
import {listarReservas} from '../src/api/reservas'
import {ApiError} from '../src/api/cliente'
import {useSession} from '../src/session/context'
import {styles as s} from '../src/components/styles'
import type {Reserva} from '../src/types/api'
export default function Reservas(){const {token,usuario,salir}=useSession();const [items,setItems]=useState<Reserva[]>([]);const [error,setError]=useState('');const [loading,setLoading]=useState(false);const [codigo,setCodigo]=useState('')
 const cargar=useCallback(async()=>{if(!token||!usuario?.pasajeroId)return;setLoading(true);setError('');try{setItems(await listarReservas(usuario.pasajeroId,token))}catch(e){if(e instanceof ApiError&&e.status===401){await salir();return}setError(e instanceof Error?e.message:'No se pudieron cargar las reservas.')}finally{setLoading(false)}},[token,usuario?.pasajeroId])
 useFocusEffect(useCallback(()=>{void cargar()},[cargar]))
 if(!token)return <Redirect href="/login"/>
 return <ScrollView contentContainerStyle={s.container}><Text style={s.title}>Mis reservas</Text><Text style={s.text}>{usuario?.email}</Text><View style={{flexDirection:'row',gap:16}}><Pressable disabled={loading} onPress={()=>void cargar()}><Text style={s.link}>Actualizar</Text></Pressable><Pressable onPress={()=>void salir().catch(()=>setError('No se pudo borrar la sesión guardada.'))}><Text style={s.link}>Cerrar sesión</Text></Pressable></View>
 <Pressable style={s.button} onPress={()=>router.push('/escanear')}><Text style={s.buttonText}>Escanear código QR</Text></Pressable>
 {!usuario?.pasajeroId&&<Text style={s.error}>Tu cuenta no tiene un pasajero vinculado. Inicia sesión con una cuenta de cliente.</Text>}
 {loading&&<ActivityIndicator/>}{!!error&&<><Text style={s.error}>{error}</Text><Pressable onPress={()=>void cargar()}><Text style={s.link}>Reintentar</Text></Pressable></>}
 {!loading&&!error&&!!usuario?.pasajeroId&&items.length===0&&<Text style={s.text}>Todavía no tienes reservas.</Text>}
 {items.map(item=><Pressable key={item.id} style={s.card} onPress={()=>router.push({pathname:'/reserva/[id]',params:{id:item.id}})}><Text style={s.title}>Vuelo {item.vueloId}</Text><Text style={s.text}>Estado: {item.estado}</Text><Text style={s.text}>Reserva: {item.id}</Text><Text style={s.link}>Ver detalles →</Text></Pressable>)}
 <Text style={s.text}>O escribe el código de tu reserva:</Text><TextInput style={s.input} value={codigo} onChangeText={setCodigo} placeholder="Código de reserva" autoCapitalize="none"/><Pressable onPress={()=>{if(codigo.trim())router.push({pathname:'/reserva/[id]',params:{id:codigo.trim()}})}}><Text style={s.link}>Buscar reserva</Text></Pressable></ScrollView>}
