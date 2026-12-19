'use client'
import { AuthContext } from '@/app/Context/AuthContext';
import { StorageContext } from '@/app/Context/StorageContext';
import { useTabContext } from '@/app/Context/TabContext';
import useFacebook from '@/app/Hook/useFacebook';
import { useModal } from '@/app/Hook/useModal';
import { useContext, useRef } from 'react';
import Logo from '../Header/Components/Logo';
import MenuItems from './Components/MenuItems/MenuItems';
import ProgressBar from './Components/ProgressBar/ProgressBar';
import styles from './styles.module.css';

const Sidebar = ({isMobileView, closeSideBar}) => {

    const { logout, user } = useContext(AuthContext)
    const { kaps, account } = useContext(StorageContext)
    const { changeTab } = useTabContext();

    const modalRef = useRef(null)
    const sideModal = useModal(modalRef)

    const contactsNum = account?.monthContactCount || 0
    const maxContacts = account?.pak?.variation?.maxContacts || 0
    const leadsPercent = ((contactsNum / maxContacts) * 100) > 100 ? 100 : (contactsNum / maxContacts) * 100

    const maxKaps = account?.pak?.variation?.maxKaps || 3
    const kapsNumber = kaps?.length
    const kapsPercent = ((kapsNumber / maxKaps) * 100) > 100 ? 100 : (kapsNumber / maxKaps) * 100


    const settingModal = () => {
        sideModal.toggle()
    }


    return (
        <div className={styles.sidebar}>
            <div className={styles.header}>
                <Logo size={80} beta={true} />
            </div>

            <div className={styles.navigation}>
                <MenuItems isMobileView={isMobileView}  closeSideBar={closeSideBar}/>
            </div>

            <div className={styles.footer}>
                <div>
                    <div className={styles.progressContent}>
                        <div className={styles.progressDescription}>
                            <p>Kap(s)</p>
                            <p>{kapsNumber}/{maxKaps}</p>
                        </div>
                        <ProgressBar percent={kapsPercent} />
                    </div>
                    <div className={styles.progressContent}>
                        <div className={styles.progressDescription}>
                            <p>Lead(s)</p>
                            <p>{contactsNum}/{maxContacts}</p>
                        </div>
                        <ProgressBar percent={leadsPercent} />
                    </div>
                </div>
                <div onClick={settingModal} className={styles.userContainer}>
                    <div>
                        <p className={styles.initiale}>{user?.firstname[0]}</p>
                    </div>
                    <div className={styles.userNameContainer}>
                        <p>{user?.firstname} {user?.lastname}</p>
                    </div>

                    <sideModal.Modal>
                        <SidebarModal modalRef={modalRef} logout={logout} displayParamsView={() => changeTab("Parametre")} />
                    </sideModal.Modal>

                </div>

            </div>
        </div>

    );
};

export default Sidebar;



const SidebarModal = ({ logout, displayParamsView, modalRef }) => {

    const { activeTab } = useTabContext();
    const { disconnectFbAccount } = useFacebook()
    const disconnect = () => {
        logout()
        // disconnectFbAccount()
    }
    return (
        <div className={styles.settingModal} ref={modalRef}>
            <div>
                <div className={styles.containerBtn} onClick={displayParamsView}>
                    <div className={activeTab === "Parametre" ? styles.active : ""} name='Parametre'>Paramètres</div>
                </div>
            </div>
            <div>
                <div onClick={disconnect}>
                    Se déconnecter
                </div>
            </div>
        </div>
    )
}
