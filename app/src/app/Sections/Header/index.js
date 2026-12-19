import Button from '@/app/Components/Button/Button';
import FlashMessage from '@/app/Components/FlashMessage/FlashMessage';
import { useNewKapContext } from '@/app/Context/NewKapContext';
import { StorageContext } from '@/app/Context/StorageContext';
import { useTabContext } from '@/app/Context/TabContext';
import iconPlus from '@assets/icons/plus-solid.svg';
import { useContext, useState } from 'react';
import styles from './styles.module.css';

const Header = () => {

    const { setProps, changeTab } = useTabContext();
    const { changeNewKap } = useNewKapContext()
    const { account, kaps } = useContext(StorageContext);
    const [flashSettings, setFlashSettings] = useState({ isOpen: false, message: "" })

    const isKapsLimitReached = kaps?.length >= account?.pak?.variation?.maxKaps

    const goToCreateKap = () => {

        if (account?.pakStatus === "inactive") return setFlashSettings({ isOpen: true, message: 'Vous devez posséder un compte actif pour pouvoir créer de nouveaux kaps' })
        if (isKapsLimitReached) return setFlashSettings({ isOpen: true, message: 'Vous avez atteint la limite de kaps autorisés par votre abonnement' })

        changeTab('Kaps')
        setProps({ createMode: true })
        changeNewKap(true)
    }

    return (
        <header className={styles.container}>
            <FlashMessage type="danger" message={flashSettings.message} isOpen={flashSettings.isOpen} close={() => setFlashSettings({ ...flashSettings, isOpen: false })} />
            <Button onClick={goToCreateKap}>
                <div className={styles.btnContent}>
                    <img src={iconPlus.src} />
                    <p>Nouveau Kap</p>
                </div>
            </Button>

        </header>
    );
};

export default Header;