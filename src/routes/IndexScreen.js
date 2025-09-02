// Exemplo de como essa lógica se encaixaria no seu App.js

import React, { useState, useEffect, useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { initDB, getSuperUsuarioCount } from '../database/db';

import { AuthProvider } from '../context/AuthContext';
import  AuthContext from '../context/AuthContext';

// Importe suas telas
import CadastroScreen from '../screens/CadastroScreen';
import LoginScreen from '../screens/LoginScreen';
import LoadingScreen from '../screens/LoadingScreen';
import DashboardScreen from '../screens/DashboardScreen';
// ... outras telas

const Stack = createStackNavigator();

const IndexScreen = () => {
    const {user, isLoading} = useContext(AuthContext);

    useEffect(() => {
        initDB();
    }, []);

    if (isLoading) {
        // Exiba uma tela de carregamento enquanto a verificação acontece
        return <LoadingScreen />; 
    }

    return (
        <NavigationContainer>
            <Stack.Navigator initialRouteName="Login" screenOptions={{headerShown: false}} >
                <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Cadastro" component={CadastroScreen} options={{ headerShown: false }} />                            
            </Stack.Navigator>
        </NavigationContainer>
        
    
    );
};

export default IndexScreen;