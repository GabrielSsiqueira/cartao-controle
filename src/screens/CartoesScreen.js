import React, { useEffect,useState,useRef,useContext } from "react";
import {
    View,
    StyleSheet,
    ActivityIndicator,
    FlatList,
    TouchableOpacity,
    Dimensions,
    Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AuthContext } from '../context/AuthContext';
import { getCartoes, getUsuarios } from '../database/db';

const { width } = Dimensions.get('window');
const ITEM_SIZE = width * 0.8;

const CreditCardItem = ({ item, onPress }) => {
    const { user } = useContext(AuthContext);

    const scaleAnim = useRef(new Animated.Value(1)).current;

    const handlePress = () => {
        Animated.spring(scaleAnim, {
            toValue: 0.95,
            useNativeDriver: true,
        }).start(() => {
            Animated.spring(scaleAnim, {
                toValue: 1,
                useNativeDriver: true,
            }).start();
        });

        onPress();
    };

    const usuarioString = item.usuarios.length > 0
        ? `Compartilhado com: ${item.usuarios.map(u => u.nome).join(', ')}`
        : 'Não compartilhado';

    return (
        <TouchableOpacity onPress={handlePress}>
            <Animated.View style={[styles.cardContainer, { transform: [{ scale: scaleAnim }] }]}>
                <View style={styles.chip}></View>
                <Text style={styles.cardBank}>{item.banco}</Text>
                <Text style={styles.cardName}>{item.nome}</Text>
                <View style={styles.infoRow}>
                    <Text style={styles.cardLabel}>Titular:</Text>
                    <Text style={styles.cardValue}>{user.nome}</Text>
                </View>
                <View style={styles.infoRow}>
                    <Text style={styles.cardLabel}>Vencimento:</Text>
                    <Text style={styles.cardValue}>{item.data_vencimento}</Text>
                </View>
                <Text style={styles.cardSharedWith}>{usuarioString}</Text>
                <Text style={styles.cardBrand}>GestorCard</Text>
            </Animated.View>
        </TouchableOpacity>
    );
};

const CartoesScreen = () => {
    const { user } = useContext(AuthContext);
    const [cartoesData, setCartoesData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchCardsData = async () => {
            try {
                if (user && user.id_super_usuario) {
                    const cartoesList = await getCartoes(user.id_super_usuario);
                    const cartoesWithUsers = await Promise.all(
                        cartoesList.map(async (cartao) => {
                            const usuarios = await getUsuarios(cartao.id_cartao);
                            return { ...cartao, usuarios };
                        })
                    );
                    setCartoesData(cartoesWithUsers);
                }
            } catch (err) {
                console.error("Erro ao buscar dados dos Cartões:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchCardsData();
    }, [user]);

    const handleCardPress = (id_cartao) => {
        console.log("Cartao clicado:", id_cartao);
    };

    const renderCardItem = ({ item }) => {
        return <CreditCardItem item={item} onPress={() => handleCardPress(item.id_cartao)} />;
    };

    const renderAddCardButton = () => {
        return (
            <TouchableOpacity style={styles.addButtonContainer} onPress={() => navigation.navigate('AdicionarCartao')}>
                <Ionicons name="add-circle-outline" size={60} color="#1E90FF" />
                <Text style={styles.addButtonText}>Adicionar Novo Cartão</Text>
            </TouchableOpacity>
        );
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#1E90FF" />
                <Text style={styles.loadingText}>Carregando Cartões...</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Text style={styles.screenTitle}>Meus Cartões</Text>
            <FlatList
                data={cartoesData}
                renderItem={renderCardItem}
                keyExtractor={(item) => item.id_cartao.toString()}
                horizontal
                showsHorizontalScrollIndicator={false}
                ListFooterComponent={renderAddCardButton}
                snapToInterval={ITEM_SIZE + 20}
                decelerationRate="fast"
                contentContainerStyle={styles.flatListContainer}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f5f5f5',
    },
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
        paddingTop: 20,
    },
    screenTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 20,
        marginLeft: 20,
        color: '#333',
    },
    flatListContainer: {
        paddingHorizontal: 10,
    },
    cardContainer: {
        width: ITEM_SIZE,
        height: ITEM_SIZE / 1.6,
        backgroundColor: '#2c4f7f',
        borderRadius: 15,
        padding: 20,
        marginHorizontal: 10,
        justifyContent: 'space-between',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6,
        marginBottom: 20,
    },
    chip: {
        width: 40,
        height: 30,
        backgroundColor: '#ffd700',
        borderRadius: 5,
    },
    cardBank: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 10,
    },
    cardName: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginTop: 5,
    },
    cardLabel: {
        color: '#ccc',
        fontSize: 12,
    },
    cardValue: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
    cardSharedWith: {
        color: '#fff',
        fontSize: 12,
        marginTop: 10,
    },
    cardBrand: {
        position: 'absolute',
        bottom: 15,
        right: 20,
        color: '#fff',
        fontSize: 20,
        fontWeight: 'bold',
        fontStyle: 'italic',
    },
    addButtonContainer: {
        width: ITEM_SIZE,
        height: ITEM_SIZE / 1.6,
        backgroundColor: '#e0e0e0',
        borderRadius: 15,
        marginHorizontal: 10,
        justifyContent: 'center',
        alignItems: 'center',
    },
    addButtonText: {
        fontSize: 16,
        marginTop: 10,
        color: '#666',
    }
});

export default CartoesScreen;