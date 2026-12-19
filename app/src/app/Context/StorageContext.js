


'use client'

import { createContext, useContext, useEffect, useState } from "react"
import { getAccount } from "../Services/accountService"
import { getAccountContacts } from "../Services/contactService"
import { getKaps } from "../Services/kapService"
import { AuthContext } from "./AuthContext"

export const StorageContext = createContext()

export const StorageProvider = ({ children }) => {

    const { accountId } = useContext(AuthContext)
    const [isDataLoading, setIsDataLoading] = useState(true)
    const [account, setAccount] = useState()
    const [kaps, setKaps] = useState()
    const [contacts, setContacts] = useState([])
    const [currentView, setCurrentView] = useState('Parametre')
    const [editObject, setEditObject] = useState(null)

    useEffect(() => {

        if (accountId) {
            Promise.all([
                sendGetAccount(),
                sendGetKaps()
            ]).then(() => {
                setIsDataLoading(false)
            }).catch(() => {
                setIsDataLoading(false)
            })
        }
    }, [accountId])

    const sendGetAccount = () => {
        return getAccount(accountId).then((res) => {
            setAccount(res)
        })
    }

    const sendGetKaps = async () => {

        try {
            const kaps = await getKaps()
            const contacts = await getAccountContacts(accountId)
            setContacts(contacts)
    
            kaps.map(kap => {
                const kapContacts = contacts.filter(contact => contact?.kap?._id === kap.id)
                kap.contacts = kapContacts
                return kap
            })
            setKaps(kaps)
            return kaps
        }
        catch (error) {
            console.error("il y a eu une erreur lors de la récupération des kaps ou des contacts",error)
        }
    };

    return (
        <StorageContext.Provider value={{
            accountId,
            isDataLoading,
            account, sendGetAccount,
            setAccount,
            kaps,
            setKaps,
            sendGetKaps,
            contacts,
            currentView, setCurrentView,
            editObject, setEditObject
        }}>
            {children}
        </StorageContext.Provider>
    )
}
