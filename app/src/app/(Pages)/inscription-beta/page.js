'use client'

import { AuthContext } from '@/app/Context/AuthContext';
import useLoadingContent from '@/app/Hook/useLoadingContent';
import Logo from '@/app/Sections/Header/Components/Logo';
import { useRouter } from 'next/navigation';
import { useContext, useEffect } from 'react';
import InscriptionForm from './Sections/InscriptionForm/InscriptionForm';
import styles from './styles.module.css';


const Inscription = () => {

    const { isAuthLoading, isLogged } = useContext(AuthContext)
    const LoadingContent = useLoadingContent([isAuthLoading]);
    const router = useRouter()

    useEffect(() => {
        if (isLogged && !isAuthLoading)
            router.push('/')
    }, [isAuthLoading]);
    return (
        <LoadingContent>
            {
                !isLogged &&
                <div className={styles.pageContent}>
                    <div className={styles.login}>
                        <div className={styles.header}>
                            <Logo size={100} />
                            <h1>Inscription</h1>
                        </div>
                        <InscriptionForm />
                    </div>
                </div>

            }
        </LoadingContent>
    );
};

export default Inscription;

