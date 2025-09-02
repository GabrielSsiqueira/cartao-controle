import React, { useState, useContext } from 'react';
import { 
    View, 
    Text, 
    SafeAreaView,
    Image,
    TextInput, 
    TouchableOpacity, 
    StyleSheet, 
    Alert 
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AuthContext from '../context/AuthContext';

// Importe sua função de banco de dados
import { loginSuperUsuario } from '../database/db'; // Verifique o caminho correto para o seu arquivo db.js

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [loading, setLoading] = useState(false);
    const { signIn } = useContext(AuthContext);

    const handleLogin = async () => {
        // Validação básica
        if (!email || !senha) {
            Alert.alert('Erro', 'Por favor, preencha todos os campos.');
            return;
        }

        setLoading(true);

        try {
            // Chama a função para buscar o usuário no banco de dados
            const usuario = await loginSuperUsuario(email, senha);
            
            // Verifica se o array de resultado não está vazio
            if (usuario && usuario.length > 0) {

                const superUsuario = usuario[0];
                // Login bem-sucedido
                await SecureStore.setItemAsync('id_super_usuario', superUsuario.id_super_usuario.toString());
                // de forma segura (Ex: Expo-SecureStore) e navegar para a Dashboard.
                signIn(superUsuario);
                Alert.alert('Sucesso!', 'Login realizado com sucesso!');
              
            } else {
                // Credenciais inválidas
                Alert.alert('Erro de Login', 'Email ou senha incorretos. Tente novamente.');
            }
        } catch (error) {
            console.error('Erro ao fazer login:', error);
            Alert.alert('Erro', 'Não foi possível fazer login. Tente novamente mais tarde.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.topSection}>
                <View style={styles.avatarCircle}>
                    <Image style={styles.avatarCircle} source={require('../../assets/logo.png')} />
                </View>
            </View>

            <View style={styles.bottomSection}>
                <Text style={styles.title}>Tela de Login</Text>

                <Text>E-mail:</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                />

                <Text>Senha:</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Senha"
                    value={senha}
                    onChangeText={setSenha}
                    secureTextEntry
                />

                <TouchableOpacity 
                    style={styles.button} 
                    onPress={handleLogin}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>
                        {loading ? 'Entrando...' : 'Entrar'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('Cadastro')}>
                    <Text style={styles.registerText}>Ainda não tem uma conta? Cadastre-se</Text>
                </TouchableOpacity>
            </View>
            
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    topSection:{
        flex: 1,
        backgroundColor: 'blue',
        justifyContent: 'flex-end',
        paddingBottom: 40,
        alignItems:'center',
    },
    avatarCircle:{
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomSection:{
        flex:2,
        backgroundColor: '#f5f5f5',
        paddingHorizontal: 30,
        paddingTop: 40,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 30,
        color: '#333',
        textAlign: 'center',
    },
    input: {
        width: '100%',
        height: 50,
        backgroundColor: '#fff',
        borderRadius: 8,
        paddingHorizontal: 15,
        fontSize: 16,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#ddd',
    },
    button: {
        width: '100%',
        height: 50,
        backgroundColor: '#1E90FF', // Um azul vibrante para o botão de login
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    registerText: {
        marginTop: 20,
        color: '#666',
        fontSize: 14,
        textAlign: 'center',
    },
});

export default LoginScreen;