import {Redirect} from 'expo-router'
import {ActivityIndicator} from 'react-native'
import {useSession} from '../src/session/context'
export default function Inicio(){const {token,cargando}=useSession(); if(cargando)return <ActivityIndicator style={{flex:1}}/>; return <Redirect href={token?'/reservas':'/login'}/>}
