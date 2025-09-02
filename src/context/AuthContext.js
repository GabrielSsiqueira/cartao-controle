import React, {createContext, useState, useEffect } from "react";
import * as SecureStore from 'expo-secure-store';
import { getSuperUsuario } from "../database/db";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() =>{
        const loadUser = async () => {
            try{
                const id_super_usuario_str = await SecureStore.getItemAsync('id_super_usuario');
                if(id_super_usuario_str){
                    const id = parseInt(id_super_usuario_str, 10);
                    const usuario = await getSuperUsuario(id);
                    if(usuario && usuario.length > 0){
                        setUser(usuario[0]);
                    }
                }
            }catch(err){
                console.log("erro ao carregar os dados", err);
            }finally{
                setIsLoading(false)
            }
        };
        loadUser()
    },[])

    const signIn = (userData) =>{
        setUser(userData);
    };

    const signOut = async () => {
        await SecureStore.deleteItemAsync('id_super_usuario');
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{user, isLoading, signIn, signOut}}>
            { children }
        </AuthContext.Provider>
    )
};

export default AuthContext;