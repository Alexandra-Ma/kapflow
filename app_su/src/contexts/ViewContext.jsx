'use client'
import { createContext, useContext, useState } from "react";

export const ViewContext = createContext()

export const ViewProvider = ({ children }) => {

    const [activeView, setActiveView] = useState('dashboard');
    const [props, setProps] = useState({});

    const [isSideBarOpen, setSideBarOpen] = useState(false)
    const closeSidebar = () => setSideBarOpen(false)

    const changeView = (tab) => {
        if(isSideBarOpen) closeSidebar();
        setActiveView(tab);
    };

    return (
        <ViewContext.Provider value={{ activeView, changeView, props, setProps, isSideBarOpen, setSideBarOpen, closeSidebar }}>
            {children}
        </ViewContext.Provider>
    )
}
export const useViewContext = () => {
    return useContext(ViewContext);
};
