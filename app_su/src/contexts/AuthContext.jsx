'use client'

import { createContext, useEffect, useState } from "react"
import { checkToken, loginService } from "../services/auth"
import { localStorageGetItem, localStorageRemovetItem, localStorageSetItem } from "../services/localStorage"


export const AuthContext = createContext()

export const LogProvider = ({ children }) => {
    const [isLogged, setIsLogged] = useState(false)
    const [isAuthLoading, setIsAuthLoading] = useState(true)
    const [user, setUser] = useState()


    useEffect(() => {
        connect()
    }, []);

    const connect = (tokenFromSignup) => {
        const token = tokenFromSignup || localStorageGetItem('token_su')
        if (token) {
            checkToken(token)
                .then((res) => {
                    setUser(res.user)
                    setIsLogged(true)
                    setIsAuthLoading(false)
                }).catch(() => {
                    setIsAuthLoading(false)
                })
        }
        else {
            setIsAuthLoading(false)
        }

    }

    const logout = () => {
        localStorageRemovetItem('token_su')
        localStorageRemovetItem('refreshToken_su')
        setIsLogged(false)
        //router.push('/connexion')
    }

    const login = (credentials) => {
        return loginService(credentials)
            .then((res) => {
                console.log(res)
                setIsLogged(true)
                localStorageSetItem('token_su', res.token);
                localStorageSetItem('refreshToken_su', res.refreshToken);
                connect(res.token);
                return res;
            })
            .catch((err) => {
                throw err;
            });
    };

    return (
        <AuthContext.Provider value={{ isLogged, setIsLogged, isAuthLoading, setIsAuthLoading, connect, logout, login, user, setUser }}>
            {children}
        </AuthContext.Provider>
    )
}
