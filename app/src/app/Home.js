'use client'
import { useRouter } from "next/navigation"
import { useContext, useEffect, useState } from "react"
import Button from "./Components/Button/Button"
import { AuthContext } from "./Context/AuthContext"
import { NewKapProvider } from "./Context/NewKapContext"
import { TabContext, TabProvider } from "./Context/TabContext"
import useLoadingContent from "./Hook/useLoadingContent"
import Header from "./Sections/Header"
import Content from './Sections/Main/Components/Content/Content'
import Sidebar from './Sections/Sidebar/page'
import styles from "./page.module.css"


const Home = () => {

    const { isAuthLoading, isLogged } = useContext(AuthContext)
    const LoadingContent = useLoadingContent([isAuthLoading]);
    const router = useRouter();

    useEffect(() => {

        if (!isLogged && !isAuthLoading) {
            router.push('/connexion')
        }
    }, [isAuthLoading]);

    return <LoadingContent>

        <TabProvider>
            <NewKapProvider>
                {
                    isLogged && <HomeContent />
                }
            </NewKapProvider>
        </TabProvider>
    </LoadingContent>

}

export default Home

const HomeContent = () => {

    const { isSideBarOpen, setSideBarOpen, closeSidebar } = useContext(TabContext)

    return <div className={styles.pageContainer}>

        {/* sidebar */}
        <div className={`${styles.sidebar} ${isSideBarOpen ? styles.sidebarOpen : styles.sidebarClosed}`}>
            <div className={styles.closeBtn}>
                <Button onClick={closeSidebar}>X</Button>
            </div>
            <Sidebar isMobileView={isSideBarOpen} closeSideBar={closeSidebar} />
        </div>

        {/* content */}
        <main className={styles.main}>

            {/* menu button */}
            {
                !isSideBarOpen &&
                <div className={styles.burger}>
                    <Button onClick={() => setSideBarOpen(true)}>
                        <div className={styles.burgerIcon}>
                            <div className={styles.bar}></div>
                            <div className={styles.bar}></div>
                            <div className={styles.bar}></div>
                        </div>
                    </Button>
                </div>
            }

            <div className={styles.header}>
                <Header />
            </div>
            <div className={styles.content}>
                <Content />
            </div>
        </main>
    </div>
}
