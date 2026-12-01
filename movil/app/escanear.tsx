import {useState} from 'react'
import {CameraView,useCameraPermissions} from 'expo-camera'
import {Redirect,router} from 'expo-router'
import {Linking,KeyboardAvoidingView,Platform,Pressable,ScrollView,Text,TextInput} from 'react-native'
import {useSession} from '../src/session/context'
import {styles as s} from '../src/components/styles'
export default function Escanear(){const {token}=useSession();const [permission,requestPermission]=useCameraPermissions();const [error,setError]=useState('');const [codigo,setCodigo]=useState('');const [scanned,setScanned]=useState(false);const [enabled,setEnabled]=useState(false)
 function abrir(value:string){const id=value.trim();if(!id||id.length>64||/[\\/\s]/.test(id)){setError('Código inválido. Usa el identificador de tu reserva.');setScanned(false);return}setScanned(true);router.replace({pathname:'/reserva/[id]',params:{id}})}
 async function activar(){try{const result=await requestPermission();if(!result.granted){setError('No se permitió usar la cámara. Puedes escribir el código o volver a tus reservas.');return}setError('');setEnabled(true)}catch{setError('La cámara no está disponible. Escribe el código o vuelve a tus reservas.')}}
 if(!token)return <Redirect href="/login"/>
 return <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':'height'}><ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled"><Text style={s.title}>Abrir reserva</Text><Text style={s.text}>Escanea un QR que contenga el código de tu reserva o escríbelo abajo.</Text>
 {!enabled&&<Pressable style={s.button} onPress={()=>void activar()}><Text style={s.buttonText}>Activar cámara</Text></Pressable>}
 {enabled&&permission?.granted&&<CameraView style={{height:300,borderRadius:12,overflow:'hidden'}} barcodeScannerSettings={{barcodeTypes:['qr']}} onMountError={()=>{setEnabled(false);setError('La cámara no está disponible. Usa la búsqueda manual.')}} onBarcodeScanned={scanned?undefined:({data})=>abrir(data)}/>}
 {!!error&&<Text style={s.error}>{error}</Text>}{permission&&!permission.granted&&!permission.canAskAgain&&<Pressable onPress={()=>void Linking.openSettings().catch(()=>setError('Abre los ajustes del teléfono para permitir la cámara.'))}><Text style={s.link}>Abrir ajustes del teléfono</Text></Pressable>}
 <TextInput style={s.input} value={codigo} onChangeText={setCodigo} placeholder="Código de reserva" autoCapitalize="none"/><Pressable style={s.button} onPress={()=>abrir(codigo)}><Text style={s.buttonText}>Buscar código</Text></Pressable><Pressable onPress={()=>router.replace('/reservas')}><Text style={s.link}>Volver a mis reservas</Text></Pressable></ScrollView></KeyboardAvoidingView>}
