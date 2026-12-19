'use client'
import Button from "@/app/Components/Button/Button";
import CheckIcon from "@/app/Components/Icons/CheckIcon";
import CrossMark from "@/app/Components/Icons/CrossMark";
import KapflowIcon from "@/app/Components/Icons/KapflowIcon";
import Input from "@/app/Components/Input/Input";
import usePassword from "@/app/Hook/usePassword";
import { resetPassword } from "@/app/Services/authService";
import smsGif from '@assets/gif/confirm-sms.gif';
import { useState } from "react";
import styles from './style.module.css';


const NouveauMotDePasse = () => {

    const [view, setView] = useState('form');
    const { setPassword, passwordErrors, regex } = usePassword();
    const [error, setError] = useState('');

    const sendLink = e => {

        e.preventDefault();

        // get token from url
        const urlParams = new URLSearchParams(window.location.search);
        const token = urlParams.get('token');

        const {password, passwordConfirm } = e.target.elements;
        const errors = [];
        if(!password.value || !passwordConfirm.value) errors.push('Veuillez remplir tous les champs')
        if(password.value !== passwordConfirm.value) errors.push('Les mots de passe ne correspondent pas')
        if(passwordErrors.length > 0) errors.push('Le mot de passe ne respecte pas les critères de sécurité')
        if(errors.length > 0) {
            const errorBloc = <div>
                {errors.map((err, idx) => <p key={idx}>{err}</p>)}
            </div>
            return setError(errorBloc)
        }
        
        // post request to api
        resetPassword(password.value, token)
        .then(res => {
            setView("message")
        })
        .catch(err => {
            console.error(err)
            setError(`Il y a eu une erreur lors de l'envoi du mail de réinitialisation de mot de passe. Veuillez réessayer plus tard ou contacter le support sur <a href="mailto:${config.support_email}">support@kapflow.fr</a>.`)
        })
    }

    return (
        <div className={styles.container}>

            <div className={styles.content}>
                {view === 'form' &&
                <>
                    <KapflowIcon size={50} color="var(--darkGrey)" clickable={false} />
                    <h1>Choisissez un nouveau mot de passe</h1>
                    <div className={styles.passwordDirectives}>
                        <p>Le mot de passe doit : </p>
                        <ul>
                            <li>{regex.length ? <span> <CheckIcon size={12} color="var(--successColor)"/></span> : <span><CrossMark  size={12} color="var(--dangerColor)"/></span>}Contenir au moins 8 caractères</li>
                            <li>{regex.upperCase ? <span> <CheckIcon size={12} color="var(--successColor)"/></span> : <span><CrossMark  size={12} color="var(--dangerColor)"/></span>}Contenir au moins une majuscule</li>
                            <li>{regex.lowerCase ? <span> <CheckIcon size={12} color="var(--successColor)"/></span> : <span><CrossMark  size={12} color="var(--dangerColor)"/></span>}Contenir au moins une minuscule</li>
                            <li>{regex.cifferNumber ? <span> <CheckIcon size={12} color="var(--successColor)"/></span> : <span><CrossMark  size={12} color="var(--dangerColor)"/></span>}Contenir au moins un chiffre</li>
                            <li>{regex.specialChar ? <span> <CheckIcon size={12} color="var(--successColor)"/></span> : <span><CrossMark  size={12} color="var(--dangerColor)"/></span>}Contenir au moins un caractère spécial (?,!,-,:...)</li>
                        </ul>
                    </div>
                    <form onSubmit={sendLink}>
                        <Input name="password" type="password" label="Nouveau mot de passe" onChange={e => setPassword(e.target.value)}/>
                        <Input name="passwordConfirm" type="password" label="Confirmer le mot de passe"/>
                        <Button type="submit">Réinitialiser</Button>
                    </form>

                    <div className={styles.error}>{error}</div>
                </>
                }
                {
                    view === 'message' &&
                    <>
                        <img src={smsGif.src} width="100px"/>
                        <h1>Votre mot de passe a été réinitialisé avec succès</h1>
                        <p className={styles.info}>Vous pouvez maintenant vous connecter avec votre nouveau mot de passe sur </p>
                        <p className={styles.info}><a href={`${process.env.NEXT_PUBLIC_APP_DOMAIN_URL}/connexion`}>votre espace Kapflow</a></p>
                    </>
                }
            </div>
        </div>
    );

};

export default NouveauMotDePasse;