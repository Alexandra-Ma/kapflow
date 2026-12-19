'use client'
import { createContext, useContext, useState } from "react";

export const TabContext = createContext()

export const TabProvider = ({ children }) => {

    const [activeTab, setActiveTab] = useState('Dashboard');
    const [props, setProps] = useState({});

    const [isSideBarOpen, setSideBarOpen] = useState(false)
    const closeSidebar = () => setSideBarOpen(false)

    const changeTab = (tab) => {
        if(isSideBarOpen) closeSidebar();
        setActiveTab(tab);
    };

    return (
        <TabContext.Provider value={{ activeTab, changeTab, props, setProps, isSideBarOpen, setSideBarOpen, closeSidebar }}>
            {children}
        </TabContext.Provider>
    )
}
export const useTabContext = () => {
    return useContext(TabContext);
};
