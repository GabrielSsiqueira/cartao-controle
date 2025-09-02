import React, { useContext } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons'; // Biblioteca de ícones do Expo

// Importe as telas que farão parte do seu Dashboard
import DashboardScreen from './DashboardScreen'; // Será sua tela inicial
import CartoesScreen from './CartoesScreen';
import UsuariosScreen from './UsuariosScreen';
import SettingsScreen from './SettingsScreen';
import AuthContext from '../context/AuthContext';

const Tab = createBottomTabNavigator();

const MainTabs = () => {
    const { user } = useContext(AuthContext);

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
                    let iconName;
                    
                    if (route.name === 'Home') {
                        iconName = focused ? 'home' : 'home-outline';
                    } else if (route.name === 'Cartões') {
                        iconName = focused ? 'card' : 'card-outline';
                    } else if (route.name === 'Usuários') {
                        iconName = focused ? 'people' : 'people-outline';
                    } else if (route.name === 'Configurações') {
                        iconName = focused ? 'settings' : 'settings-outline';
                    }

                    return <Ionicons name={iconName} size={size} color={color} />;
                },
                tabBarActiveTintColor: '#1E90FF', // Cor do ícone e texto da aba ativa
                tabBarInactiveTintColor: 'gray', // Cor da aba inativa
                tabBarStyle: {
                    backgroundColor: '#fff',
                    borderTopWidth: 1,
                    borderTopColor: '#ddd',
                },
                headerShown: false // Oculta o cabeçalho das telas de cada aba
            })}
        >
            {user ? (
                <>
                    <Tab.Screen name="Home" component={DashboardScreen}></Tab.Screen>
                    <Tab.Screen name="Cartões" component={CartoesScreen}></Tab.Screen>
                    <Tab.Screen name="Usuários" component={UsuariosScreen}></Tab.Screen>
                    <Tab.Screen name="Configurações" component={SettingsScreen}></Tab.Screen>
                </>
            ) : (
                <>
                    <Tab.Screen name="Login" component={LoginScreen}></Tab.Screen>
                </>
            )}
            
        </Tab.Navigator>
    );
};

export default MainTabs;