'use client'

import Button from '@/app/Components/Button/Button';
import Input from '@/app/Components/Input/Input';
import { AuthContext } from '@/app/Context/AuthContext';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useContext, useState } from 'react';
import styles from './styles.module.css';

const ConnectionForm = () => {

    const router = useRouter()
    const [errors, setErrors] = useState({})
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useContext(AuthContext)

    const sendCredentials = (e) => {
        e.preventDefault()
        if (!isLoading) {
            setIsLoading(true)
            const { email, password } = e.target
            const credentials = { email: email?.value, password: password?.value }
            const validSubmit = formValidation(credentials)
            if (validSubmit) {
                login(credentials)
                    .then(() => {
                        router.push('/')
                    })
                    .catch((err) => {
                        setIsLoading(false)
                        if (err?.response?.status === 401) {
                            setErrors((prevData) => ({ ...prevData, submit: "Identifiants invalides" }));
                        } else {
                            setErrors((prevData) => ({ ...prevData, submit: `Une erreur s'est produite veuillez réessayer ou contactez ${process.env.SUPPORT_EMAIL}` }));
                        }
                    });
            }
            else {
                setIsLoading(false)
            }
        }



    }

    const handleTargetInput = (e) => {
        setErrors((prevData) => ({ ...prevData, [e.target.name]: "", submit: "" }))
    }

    const formValidation = (credentials) => {

        let validation = true;
        const updatedErrors = {};

        if (!credentials?.email) {
            validation = false;
            updatedErrors.email = 'email requis';
        }

        if (!credentials?.password) {
            validation = false;
            updatedErrors.password = 'mot de passe requis';
        }

        if (!validation) {
            setErrors((prevData) => ({ ...prevData, ...updatedErrors }));
        }
        return validation
    }


    return (

        <form onSubmit={sendCredentials} className={styles.connexion}>
            <div className={styles.inputGroup}>
                <Input onFocus={handleTargetInput} name="email" placeholder="Adresse e-mail" type="text" />
                {
                    errors?.email &&
                    <p className={styles.errorMessage}>{errors.email}</p>
                }
            </div>

            <div className={styles.inputGroup}>
                <Input onFocus={handleTargetInput} name="password" placeholder="Mot de passe" type="password" />
                {
                    errors?.password &&
                    <p className={styles.errorMessage}>{errors.password}</p>
                }
            </div>


            <div className={styles.inputGroup}>
                <Button type="submit">
                    Connexion
                </Button>
                {
                    errors?.submit &&
                    <p className={styles.errorMessage}>{errors.submit}</p>
                }
            </div>

            <p className={styles.toRegister}>Pas encore membre ? <Link href="/inscription-beta">S'inscrire</Link></p>
        </form>

    );
};

export default ConnectionForm;

