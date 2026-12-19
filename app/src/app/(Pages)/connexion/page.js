'use client'

import { AuthContext } from '@/app/Context/AuthContext';
import useLoadingContent from '@/app/Hook/useLoadingContent';
import Logo from '@/app/Sections/Header/Components/Logo';
import { useRouter } from 'next/navigation';
import { useContext, useEffect } from 'react';
import ConnectionForm from './Sections/ConnectionForm/ConnectionForm';
import styles from './styles.module.css';


const Connexion = () => {

    const { isAuthLoading, isLogged } = useContext(AuthContext)
    const LoadingContent = useLoadingContent([isAuthLoading]);
    const router = useRouter()

    useEffect(() => {
        if (isLogged && !isAuthLoading) {
            router.push('/')
        }


    }, [isAuthLoading]);


    return (
        <LoadingContent>
            {
                !isLogged &&
                <div className={styles.pageContent}>
                    <div className={styles.login}>
                        <div className={styles.header}>
                            <Logo size={100} />
                            <h1>Connexion</h1>
                        </div>
                        <ConnectionForm />
                    </div>
                </div>

            }
        </LoadingContent>
    );
};

export default Connexion;

