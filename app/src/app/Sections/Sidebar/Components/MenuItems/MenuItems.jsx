
import { useTabContext } from '@/app/Context/TabContext';
import demoIconBlack from '@assets/icons/calendar-circle-user-solid-b.svg';
import demoIconGrey from '@assets/icons/calendar-circle-user-solid.svg';
import kapsIconBlack from '@assets/icons/fishing-rod-solid-b.svg';
import kapsIconGrey from '@assets/icons/fishing-rod-solid.svg';
import abonnementIconBlack from '@assets/icons/tag-solid-b.svg';
import abonnementIconGrey from '@assets/icons/tag-solid.svg';
import vectorBlack from '@assets/icons/vector-b.svg';
import vectorGrey from '@assets/icons/vector.svg';
import { useState } from 'react';
import styles from './styles.module.css';

const MenuItems = ({ isMobileView, closeSideBar }) => {
    const [linkHovered, setLinkHovered] = useState(null)
    const { activeTab, changeTab, setProps } = useTabContext();

    const goTab = (tab) => {
        if (tab === 'Kaps') {
            changeTab('Kaps')
            setProps({ newKap: false })
        }
        else changeTab(tab)

        if (isMobileView) closeSideBar()
    }

    const imgSrc = {
        dashboard: activeTab === "Dashboard" || linkHovered === "Dashboard" ? vectorBlack.src : vectorGrey.src,
        kaps: activeTab === "Kaps" || linkHovered === "Kaps" ? kapsIconBlack.src : kapsIconGrey.src,
        sub: activeTab === "Abonnement" || linkHovered === "Abonnement" ? abonnementIconBlack.src : abonnementIconGrey.src,
        demo: activeTab === "Demo" || linkHovered === "Demo" ? demoIconBlack.src : demoIconGrey.src,
    }

    return (
        <div className={styles.menu}>
            <p className={styles.title}>VUE D'ENSEMBLE</p>

            <div
                onClick={() => goTab('Dashboard')}
                onMouseEnter={() => setLinkHovered('Dashboard')}
                onMouseLeave={() => setLinkHovered(null)}
                className={`${styles.containerBtn} ${activeTab === "Dashboard" && styles.active}`}>
                <img src={imgSrc.dashboard} />
                <p>Tableau de bord</p>
            </div>

            <div
                onClick={() => goTab('Kaps')}
                onMouseEnter={() => setLinkHovered('Kaps')}
                onMouseLeave={() => setLinkHovered(null)}
                className={`${styles.containerBtn} ${activeTab === "Kaps" && styles.active}`}>

                <img src={imgSrc.kaps} />
                <p>Kaps</p>
            </div>

            <div
                onClick={() => goTab('Abonnement')}
                onMouseEnter={() => setLinkHovered('Abonnement')}
                onMouseLeave={() => setLinkHovered(null)}
                className={`${styles.containerBtn} ${activeTab === "Abonnement" && styles.active}`}>

                <img src={imgSrc.sub} />
                <p>Abonnement</p>
            </div>

            {/* <div
                onClick={() => goTab('Demo')}
                onMouseEnter={() => setLinkHovered('Demo')}
                onMouseLeave={() => setLinkHovered(null)}
                className={`${styles.containerBtn} ${activeTab === "Demo" && styles.active}`}>

                <img src={imgSrc.demo} />
                <p>Réserver une démo</p>
            </div> */}

        </div>
    );
};

export default MenuItems;
