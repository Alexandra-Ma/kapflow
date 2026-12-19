'use client'
import config from "@/app-config.js";
import Button from "@/app/Components/Button/Button";
import KapflowIcon from "@/app/Components/Icons/KapflowIcon";
import Input from "@/app/Components/Input/Input";
import { sendResetPassword } from "@/app/Services/authService";
import smsGif from '@assets/gif/confirm-sms.gif';
import { useState } from "react";
import styles from './style.module.css';

const ResetPassword = () => {

    const [error, setError] = useState(false)
    const [view, setView] = useState('form')
    const [email, setEmail] = useState('')

    const sendLink = e => {
    
        e.preventDefault();

        const { email } = e.target.elements;
        
        sendResetPassword(email.value)
        .then(res => {
            setEmail(email.value)
            setView("message")
        })
        .catch(err => {
            console.error(err)
            setError(true)
        })
    }

    return (
        <div className={styles.container}>
            <div className={styles.content}>
                
            {view === 'form' &&
                <>
                    <KapflowIcon size={50} color="var(--darkGrey)" clickable={false} />
                    <h1>Entrez votre email pour recevoir votre lien de réinitilisation de votre mot de passe</h1>
                    <form onSubmit={sendLink}>
                        <Input name="email" type="email" label="Email"/>
                        <Button type="submit">Envoyer</Button>
                    </form>
                    {error && <p className={styles.info}>Il y a eu une erreur lors de l'envoi du mail de réinitialisation de mot de passe. Veuillez réessayer plus tard ou contacter le support sur <a href={`mailto:${config.support_email}`}>support@kapflow.fr</a>.</p>}
                </>
            }
            {
                view === 'message' &&
                <>
                    <img src={smsGif.src} width="100px"/>
                    <h1>Votre lien lien de réinitialisation arrive par mail à l'dresse <span className={styles.email}>{email}</span></h1>
                    <p className={styles.info}>(cette opération peut prendre un peu de temps...)</p>
                </>
            }

            </div>
        </div>
    );

};

export default ResetPassword;