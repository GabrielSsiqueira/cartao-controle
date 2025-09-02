import React, { useEffect, useRef } from 'react';
import { 
    View, 
    Text, 
    StyleSheet, 
    Animated, 
    Easing, 
    ActivityIndicator 
} from 'react-native';

const LoadingScreen = () => {
    const fadeAnim = useRef(new Animated.Value(0)).current; // Para a animação de fade
    const scaleAnim = useRef(new Animated.Value(1)).current; // Para a animação de escala (pulsação)

    useEffect(() => {
        // Animação de Fade In para o cartão
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
        }).start();

        // Animação de Pulsação (loop) para o cartão
        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(scaleAnim, {
                    toValue: 1.05, // Aumenta um pouco o tamanho
                    duration: 800,
                    easing: Easing.ease,
                    useNativeDriver: true,
                }),
                Animated.timing(scaleAnim, {
                    toValue: 1, // Volta ao tamanho normal
                    duration: 800,
                    easing: Easing.ease,
                    useNativeDriver: true,
                }),
            ])
        );
        pulse.start();

        return () => {
            pulse.stop(); // Interrompe a animação ao desmontar o componente
        };
    }, [fadeAnim, scaleAnim]);

    return (
        <View style={styles.container}>
            <Animated.View style={[
                styles.cardContainer,
                {
                    opacity: fadeAnim, // Aplica a opacidade da animação
                    transform: [{ scale: scaleAnim }] // Aplica a escala da animação
                }
            ]}>
                {/* Ícone ou representação visual de chip/logo */}
                <View style={styles.chip}></View> 
                
                <Text style={styles.cardNumber}>**** **** **** 1234</Text> 
                
                <View style={styles.cardFooter}>
                    <Text style={styles.cardHolder}>TITULAR DO CARTÃO</Text>
                    <Text style={styles.validThru}>VALIDADE 12/25</Text>
                </View>
                
                <Text style={styles.brandName}>GestorCard</Text>
            </Animated.View>

            <ActivityIndicator size="large" color="#4CAF50" style={styles.spinner} />
            <Text style={styles.loadingText}>Carregando informações...</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1E3A5F', // Um azul escuro ou cinza chumbo para fundo premium
    },
    cardContainer: {
        width: 300,
        height: 180,
        backgroundColor: '#2C4F7F', // Um azul mais claro para o cartão
        borderRadius: 15,
        padding: 20,
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 40,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 15,
        elevation: 10,
        position: 'relative', // Para posicionar a marca
    },
    chip: {
        width: 40,
        height: 30,
        backgroundColor: '#FFD700', // Cor dourada para o chip
        borderRadius: 5,
        marginBottom: 10,
    },
    cardNumber: {
        color: '#fff',
        fontSize: 22,
        fontWeight: 'bold',
        letterSpacing: 2,
    },
    cardFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
    },
    cardHolder: {
        color: '#ccc',
        fontSize: 12,
        fontWeight: '500',
    },
    validThru: {
        color: '#ccc',
        fontSize: 12,
        fontWeight: '500',
    },
    brandName: {
        position: 'absolute',
        bottom: 15,
        right: 20,
        color: '#fff',
        fontSize: 24,
        fontWeight: 'bold',
        fontStyle: 'italic', // Adiciona um toque de estilo à marca
        textShadowColor: 'rgba(0, 0, 0, 0.3)',
        textShadowOffset: { width: 1, height: 1 },
        textShadowRadius: 2,
    },
    spinner: {
        marginTop: 20, // Mais espaço entre o cartão e o spinner
    },
    loadingText: {
        fontSize: 18,
        color: '#E0E0E0', // Cor mais clara para o texto no fundo escuro
        marginTop: 15,
        fontWeight: '500',
    },
});

export default LoadingScreen;