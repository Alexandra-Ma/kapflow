
import { createContext, useContext, useState } from "react"

export const NewKapContext = createContext()

export const NewKapProvider = ({ children }) => {

    const [newKap, setNewKap] = useState(false)

    const changeNewKap = (value) => {
        setNewKap(value)
    }
    return (
        <NewKapContext.Provider value={{ changeNewKap, newKap }}>
            {children}
        </NewKapContext.Provider>
    )
}
export const useNewKapContext = () => {
    return useContext(NewKapContext);
};