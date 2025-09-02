import React, { useState } from 'react';
import { 
    View,
    SafeAreaView,
    Image, 
    Text, 
    TextInput, 
    TouchableOpacity, 
    StyleSheet, 
    Alert 
} from 'react-native';

// Importe sua função de banco de dados
import { addSuperUsuario } from '../database/db'; // Verifique o caminho correto para o seu arquivo db.js

// Importe sua função de login
import { loginSuperUsuario } from '../database/db'; 

const CadastroScreen = ({ navigation }) => {
    const [nome, setNome] = useState('');
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');
    const [loading, setLoading] = useState(false);

    const handleCadastro = async () => {
        // Validação básica
        if (!nome || !email || !senha) {
            Alert.alert('Erro', 'Por favor, preencha todos os campos.');
            return;
        }

        setLoading(true);

        try {
            // Chama a função para adicionar o superusuário no banco de dados
            const novoUsuarioId = await addSuperUsuario(nome, email, senha);
            
            // Verifica se o usuário foi criado com sucesso (o ID será > 0)
            if (novoUsuarioId) {
                Alert.alert('Sucesso!', 'Conta criada com sucesso! Faça login para continuar.');
                
                // Redireciona o usuário para a tela de Login
                navigation.navigate('Login'); 
            } else {
                // Caso a função addSuperUsuario não retorne um ID válido
                Alert.alert('Erro', 'Não foi possível criar a conta. Tente novamente.');
            }
        } catch (error) {
            console.error('Erro ao cadastrar:', error);
            // Mensagem de erro mais amigável para o usuário
            Alert.alert('Erro', 'Não foi possível criar a conta. Verifique os dados e tente novamente.');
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
                <Text style={styles.title}>Criar Nova Conta</Text>
                
                <Text>Nome:</Text>
                <TextInput
                    style={styles.input}
                    placeholder="Nome"
                    value={nome}
                    onChangeText={setNome}
                />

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
                    onPress={handleCadastro}
                    disabled={loading}
                >
                    <Text style={styles.buttonText}>
                        {loading ? 'Cadastrando...' : 'Cadastrar'}
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.loginText}>Já tem uma conta? Faça login</Text>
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
        flex:1,
        backgroundColor: 'blue',
        justifyContent: 'flex-end',
        alignItems: 'center',
        paddingBottom: 40,    
    },
    avatarCircle:{
        width:100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
    },
    bottomSection:{
        flex: 2,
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
        backgroundColor: '#4CAF50',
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
    loginText: {
        marginTop: 20,
        color: '#666',
        fontSize: 14,
        textAlign:'center',
    },
});

export default CadastroScreen;