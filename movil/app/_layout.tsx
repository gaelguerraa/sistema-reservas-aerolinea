import {Stack} from 'expo-router'
import {SafeAreaProvider, SafeAreaView} from 'react-native-safe-area-context'
import {SessionProvider} from '../src/session/context'
export default function RootLayout(){return <SafeAreaProvider><SessionProvider><SafeAreaView style={{flex:1}} edges={['bottom']}><Stack screenOptions={{headerTitle:'Aerolínea',headerTintColor:'#173a75'}}/></SafeAreaView></SessionProvider></SafeAreaProvider>}
