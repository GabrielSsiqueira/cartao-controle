import React, { useState, useEffect, useContext } from "react";
import { View,Text,StyleSheet, ActivityIndicator, ScrollView, Dimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import AuthContext from '../context/AuthContext';

import {getCartoes, getUsuarios,getCompraCountByCartao } from '../database/db'

const screenWidth = Dimensions.get("window").width;

const DashboardScreen = () => {
    const {user} = useContext(AuthContext);
    const [cardsData, setCardsData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try{
                const id_super_usuario = user.id_super_usuario;

                if(id_super_usuario) {
                    const cartoesList = await getCartoes(id_super_usuario);
                    const allCardsData = [];

                    for(const cartao of cartoesList){
                        const usuariosList = await getUsuarios(cartao.id_cartao);
                        const comprasCount = await getCompraCountByCartao(cartao.id_cartao);

                        allCardsData.push({
                            id: cartao.id_cartao,
                            nome: cartao.nome,
                            usuariosVinculados: usuariosList.length,
                            comprasFeitas: comprasCount,
                        });
                    }
                    setCardsData(allCardsData);
                }
            }catch(error){
                console.log("erro ao buscar dados do dashboard:", error);
            }finally{
                setIsLoading(false);
            }
        };

        if(user){
            fetchDashboardData();
        }
        
    }, [user]);

    if(isLoading){
        return(
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1E90FF" />
                <Text style={styles.loadingText}>Carregando Informações...</Text>
            </View>
        );
    }

    // preparando dados para grafico 
    const chartData = {
        labels: cardsData.map(card => card.nome),
        datasets:[{
            data: cardsData.map(card => card.comprasFeitas)
        }]
    };

    const chartConfig = {
        backgroundGradientFrom: "#fff",
        backgroundGradientFromOpacity: 0.5,
        backgroundGradientTo: "#fff",
        backgroundGradientToOpacity: 1,
        color:(opacity = 1 ) => `rgba(30, 144, 255, ${opacity})`,
        labelColor:(opacity = 1 ) => `rgba(0,0,0,${opacity})`,
        strokeWidth: 2,
        barPercentage: 0.5,
    };

    const nomeUsuario = user ? user.nome.split(' ')[0] : 'Usuário';

    return (
        <ScrollView style={styles.container}>
            <Text style={styles.welcomeText}>Olá, {nomeUsuario}!</Text>

            <Text style={styles.sectionTitle}>Resumo dos Cartões</Text>
            <View style={styles.cardListContainer}>
                {cardsData.map(card => (
                    <View key={card.id} style={styles.cardSummary}>
                        <Text style={styles.cardNome}>{card.nome}</Text>
                        <Text style={styles.cardInfo}>
                            {card.usuariosVinculados} Usuários Vinculados
                        </Text>

                        <Text style={styles.cardInfo}>
                            {card.comprasFeitas} Compras Realizadas
                        </Text>
                    </View>

                ))}
            </View>

            <Text style={styles.sectionTitle}>Compras Por Cartão</Text>
            {cardsData.length > 0 && (
                <View style={styles.chartContainer}>
                    <BarChart
                       data={chartData}
                       width={screenWidth - 40}
                       height={220}
                       yAxisLabel=""
                       chartConfig={chartConfig}
                       verticalLabelRotation={30} 
                    />
                </View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    loadingContainer:{
        flex:1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    container:{
        flex:1,
        backgroundColor: '#f5f5f5',
        paddingHorizontal: 20,
        paddingTop: 40,
    },
    welcomeText:{
        fontSize: 32,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 20,
    },
    sectionTitle:{
        fontSize: 20,
        fontWeight: 'bold',
        color: '#555',
        marginTop: 20,
        marginBottom: 10,
    },
    cardListContainer:{
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    cardSummary:{
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 15,
        marginBottom: 10,
        width: '48%',
        shadowColor: '#000',
        shadowOffset:{width: 0, height: 1},
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    cardNome:{
        fontSize: 18,
        fontWeight: 'bold',
        color:'#1E90FF',
        marginBottom: 5,
    },
    cardInfo:{
        fontSize: 14,
        color:'#666',
        marginTop: 3,
    },
    chartContainer:{
        backgroundColor: '#fff',
        borderRadius: 10,
        padding: 10,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset:{width: 0, height: 1},
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
        alignItems: 'center',
    },

});

export default DashboardScreen;