import Button from '@/app/Components/Button/Button';
import useFacebook from '@/app/Hook/useFacebook';
import styles from './styles.module.css'
import Loader from '@/app/Components/Loader/Loader';
import { useFacebookContext } from '@/app/Context/FacebookContext';
import { useEffect } from 'react';

const Facebook = () => {
    const { isLoading, connectFbAccount, disconnectFbAccount } = useFacebook()

    const { fbUser } = useFacebookContext()

    if (isLoading)
        return (

            <Loader options={{ noFullPage: true }} />

        );
    return (

        <div>
            <div className={styles.facebookContainer}>
                {fbUser ?
                    <>
                        <p>Vous êtes actuellement connecté avec Facebook au compte de {fbUser?.name}</p>
                        <Button className={styles.fbBtnDisconnect} variant='btnCancel' onClick={disconnectFbAccount}>Se déconnecter</Button>
                    </>
                    :
                    <Button variant='btnInfo' onClick={connectFbAccount}>Se connecter à Facebook</Button>
                }
            </div>
        </div>

    );
};

export default Facebook;