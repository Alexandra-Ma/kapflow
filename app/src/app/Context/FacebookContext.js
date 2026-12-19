'use client'
import { createContext, useContext, useState } from "react"

export const FacebookContext = createContext()

export const FacebookProvider = ({ children }) => {

    const [fbUser, setFbUser] = useState(null)
    const [pagesList, setPagesList] = useState(null)
    const [leadgenForms, setLeadgenForms] = useState(null)

    const updateFbUser = (value) => {
        setFbUser(value)
    }

    const updatePageList = (value) => {
        setPagesList(value)
    }

    const updateLeadgenForms = (value) => {
        setLeadgenForms(value)
    }

    return (
        <FacebookContext.Provider value={{ updateFbUser, fbUser, updatePageList, pagesList, updateLeadgenForms, leadgenForms }}>
            {children}
        </FacebookContext.Provider>
    )
}
export const useFacebookContext = () => {
    return useContext(FacebookContext);
};