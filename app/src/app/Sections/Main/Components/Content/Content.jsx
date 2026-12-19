
import { useTabContext } from '@/app/Context/TabContext';
import Dashboard from '@/app/Sections/Main/Views/Dashboard/page';
import Demo from '@/app/Sections/Main/Views/Demo/page';
import Kaps from '@/app/Sections/Main/Views/Kaps/page';
import Subscription from '@/app/Sections/Main/Views/Subscription/page';
import Parameter from '../../Views/Parameter/page';
import Banner from '../Banner/Banner';
import styles from './styles.module.css';
import { useContext, useEffect, useState } from 'react';
import FlashMessage from '@/app/Components/FlashMessage/FlashMessage';
import { StorageContext } from '@/app/Context/StorageContext';


const Content = () => {
    const { activeTab, props } = useTabContext();
    const [flashSettings, setFlashSettings] = useState({ isOpen: false, message: "" })
    const { sendGetKaps } = useContext(StorageContext)


    const url = new URL(process.env.NEXT_PUBLIC_MERCURE_URL);

    url.searchParams.append('topic', '/contact');

    useEffect(() => {

        const eventSource = new EventSource(url);
        eventSource.onmessage = (e) => {
            const parsedObject = JSON.parse(e.data);
            setFlashSettings({ isOpen: true, message: `${parsedObject.firstname} vient de compléter votre formulaire` })
            sendGetKaps()
        }

        return () => {
            eventSource.close()
        }
    }, []);

    return (
        <div className={styles.containerContent}>
            <Banner name={null} />
            <FlashMessage type="success" message={flashSettings.message} isOpen={flashSettings.isOpen} close={() => setFlashSettings({ ...flashSettings, isOpen: false })} />
            {activeTab === "Dashboard" && <Dashboard />}
            {activeTab === "Kaps" && <Kaps {...props} />}
            {activeTab === "Abonnement" && <Subscription />}
            {activeTab === "Demo" && <Demo />}
            {activeTab === "Parametre" && <Parameter />}
        </div>
    );
};

export default Content;
