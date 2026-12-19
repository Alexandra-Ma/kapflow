'use client'
import ThanksForm from '@/app/(Pages)/thanks/Section/ThanksForm/ThanksForm';
import styles from './styles.module.css';

const ThankYou = ({kap, firstname}) => {

    return (
        <div className={styles.container} style={{ backgroundImage: `url(${kap.bgUrl})` }}>
            <div className={styles.background}>
                <ThanksForm firstname={firstname} resourceName={kap.ressourceName}/>
            </div>
        </div>
    );
}

export default ThankYou