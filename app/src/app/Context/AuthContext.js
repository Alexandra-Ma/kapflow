'use client'

import { useRouter } from "next/navigation"
import { createContext, useEffect, useState } from "react"
import { checkToken, loginService } from "../Services/authService"
import { localStorageGetItem, localStorageRemovetItem, localStorageSetItem } from "../Services/localStorage"


export const AuthContext = createContext()

export const LogProvider = ({ children }) => {
    const [isLogged, setIsLogged] = useState(false)
    const [isAuthLoading, setIsAuthLoading] = useState(true)
    const router = useRouter()
    const [accountId, setAccountId] = useState()
    const [user, setUser] = useState()


    useEffect(() => {
        connect()
    }, []);

    const connect = (tokenFromSignup, accountIdFromSignup) => {
        const token = tokenFromSignup || localStorageGetItem('token')
        const accountId = accountIdFromSignup || localStorageGetItem('accountId')
        if (token && accountId) {
            checkToken(token)
                .then((res) => {
                    setUser(res.user)
                    setAccountId(accountId)
                    setIsLogged(true)
                    setIsAuthLoading(false)
                }).catch((err) => {
                    setIsAuthLoading(false)
                })
        }
        else {
            setIsAuthLoading(false)
        }

    }

    const logout = () => {
        localStorageRemovetItem('token')
        localStorageRemovetItem('refreshToken')
        localStorageRemovetItem('accountId')
        setIsLogged(false)
        router.push('/connexion')
    }

    const login = (credentials) => {
        return loginService(credentials)
            .then((res) => {
                setIsLogged(true)
                localStorageSetItem('token', res.token);
                localStorageSetItem('refreshToken', res.refreshToken);
                localStorageSetItem('accountId', res.accounts[0].id);
                connect(res.token, res.accounts[0].id);
                return res;
            })
            .catch((err) => {
                throw err;
            });
    };

    return (
        <AuthContext.Provider value={{ isLogged, setIsLogged, isAuthLoading, accountId, setIsAuthLoading, connect, logout, login, user,setUser }}>
            {children}
        </AuthContext.Provider>
    )
}
