import {useState} from 'react'
import {Redirect, router} from 'expo-router'
import {ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput} from 'react-native'
import {styles as s} from '../src/components/styles'
import {useSession} from '../src/session/context'
export default function Login(){const {token,entrar}=useSession(); const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [error,setError]=useState('');const [loading,setLoading]=useState(false)
 async function submit(){if(!email.trim()||!password){setError('Ingresa tu correo y contraseña.');return} setLoading(true);setError('');try{await entrar(email.trim(),password);router.replace('/reservas')}catch(e){setError(e instanceof Error?e.message:'No fue posible iniciar sesión.')}finally{setLoading(false)}}
 if(token)return <Redirect href="/reservas"/>
 return <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':'height'}><ScrollView contentContainerStyle={s.container} keyboardShouldPersistTaps="handled"><Text style={s.title}>Tu viaje, a la mano</Text><Text style={s.text}>Inicia sesión para consultar tus reservas.</Text><TextInput style={s.input} placeholder="Correo electrónico" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email"/><TextInput style={s.input} placeholder="Contraseña" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password"/>{!!error&&<Text style={s.error}>{error}</Text>}<Pressable style={s.button} disabled={loading} onPress={submit}>{loading?<ActivityIndicator color="white"/>:<Text style={s.buttonText}>Iniciar sesión</Text>}</Pressable></ScrollView></KeyboardAvoidingView>}
