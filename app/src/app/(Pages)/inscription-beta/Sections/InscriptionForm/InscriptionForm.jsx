'use client'

import config from '@/app-config';
import Button from '@/app/Components/Button/Button';
import Input from '@/app/Components/Input/Input';
import { AuthContext } from '@/app/Context/AuthContext';
import usePassword from '@/app/Hook/usePassword';
import { signup } from '@/app/Services/authService';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useContext, useState } from 'react';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import styles from './styles.module.css';


const InscriptionForm = () => {

    const router = useRouter()
    const [errors, setErrors] = useState({})
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useContext(AuthContext)
    const [phone, setPhone] = useState()
    const { isValidPassWord, passwordErrors, setPassword } = usePassword()

    const sendCreateAccount = (e) => {

        e.preventDefault()
        if (!isLoading) {
            setIsLoading(true)
            const formFields = Object.values(e.target).reduce((fields, field) => {
                if (field.name) {
                    fields[field.name] = field.value;
                }
                return fields;
            }, {});
            formFields.phone = phone

            const valid = validForm(formFields)
            if (valid) {
                signup(formFields)
                .then((res) => {
                    const credentials = { email: formFields.email, password: formFields.password }
                    login(credentials).then(() => {
                        router.push('/')
                    })
                })
                .catch((err) => {
                    
                    setIsLoading(false)
                    if (err?.response?.status === 409) {
                        setErrors((prevData) => ({ ...prevData, submit: "Impossible de créer ce compte, un compte avec cet email existe déjà" }));
                    } 
                    else if(err?.response?.status === 400) {
                        const errors = err?.errors || null
                        if(errors) {
                            const errorKeys = {
                                INVALID_EMAIL:"email invalide" ,
                                INVALID_PHONE:"téléphone invalide",
                                NOT_STRONG_ENOUGH: "ce mot de passe ne répond pas aux critères de sécurité requis",
                                OTHER: "erreur interne"
                            }
                            for (const error in errors) {
                                if(errors[error]) {
                                    if(errorKeys[error]) errors[error] = errorKeys[errors[error]] || "erreur"
                                    else errors.submit = `Une erreur s'est produite veuillez réessayer ou contacter ${config.support_email}`
                                }

                            }
                            setErrors((prevData) => ({ ...prevData, ...errors }));
                        }
                    }
                    else {
                        setErrors((prevData) => ({ ...prevData, submit: `Une erreur s'est produite veuillez réessayer ou contacter ${config.support_email}` }));
                    }
                })
            }
            else {
                setIsLoading(false)
            }
        }

    }

    const validForm = (formFields) => {
        let valid = true
        const updatedErrors = {};

        for (const [key, value] of Object.entries(formFields)) {
            if (!value) {
                updatedErrors[key] = 'champ requis';
                valid = false
            }
        }

        if (formFields?.password !== formFields?.confirmPassword) {
            updatedErrors.confirmPassword = 'les mots de passe ne correspondent pas';
            valid = false
        }

        const password = formFields?.password
        if(password && !isValidPassWord) {
            updatedErrors.password = passwordErrors.join(', ')

            valid = false
        }

        const email = formFields?.email
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            updatedErrors.email = 'email invalide';
            valid = false
        }


        const isPhoneValid = phone ? isValidPhoneNumber(phone) : false
        if (!isPhoneValid) {
            updatedErrors.phone = phone === undefined ? 'champ requis' : 'numéro de téléphone invalide';
            valid = false
        }

        if (!valid) {
            setErrors((prevData) => ({ ...prevData, ...updatedErrors }));
        }
        return valid

    }

    const handleTargetInput = (e) => {
        setErrors((prevData) => ({ ...prevData, [e.target.name]: "", submit: "" }))
    }

    return (

        <form onSubmit={sendCreateAccount} className={styles.inscription}>
            <div className={styles.inputGroup}>
                <Input onFocus={handleTargetInput} name="firstname" placeholder={"Votre prénom *"} type="text" />
                {
                    errors?.firstname &&
                    <p className={styles.errorMessage}>{errors.firstname}</p>
                }
            </div>
            
            <div className={styles.inputGroup}>
                <Input onFocus={handleTargetInput} name="lastname" placeholder={"Votre nom *"} type="text" />
                {
                    errors?.lastname &&
                    <p className={styles.errorMessage}>{errors.lastname}</p>
                }
            </div>
            
            <div className={styles.inputGroup}>
                <Input onFocus={handleTargetInput} name="email" placeholder={"Adresse e-mail *"} type="text" />
                {
                    errors?.email &&
                    <p className={styles.errorMessage}>{errors.email}</p>
                } 
            </div>

            <div className={styles.inputGroup}>
                <div className={styles.inputTelFlag}>
                    <PhoneInput
                        name="phone"
                        onFocus={handleTargetInput} 
                        placeholder="Téléphone *"
                        defaultCountry="FR"
                        value={phone}
                        onChange={setPhone} />
                </div>
                {
                    errors?.phone &&
                    <p className={styles.errorMessage}>{errors.phone}</p>
                }                
            </div>
            <div className={styles.inputGroup}>
                <p className={styles.passwordInfo}>Le mot de passe doit contenir au moins 8 caractères dont une majuscule, une minuscule, un chiffre et un caractère spécial (?,!,-,...)</p>
            </div>
            <div className={styles.inputGroup}>
                <Input onFocus={handleTargetInput} name="password" placeholder={"Mot de passe *"} type="password" onChange={e => setPassword(e.target.value)} />
                {
                    errors?.password &&
                    <p className={styles.errorMessage}>{errors.password}</p>
                }  
            </div>

            <div className={styles.inputGroup}>
                <Input onFocus={handleTargetInput} name="confirmPassword" placeholder={"Confirmation du mot de passe *"} type="password" />
                {
                    errors?.confirmPassword &&
                    <p className={styles.errorMessage}>{errors.confirmPassword}</p>
                }   
            </div>
            
            <div className={styles.inputGroup}>
                <Button type="submit">
                    S'inscrire
                </Button>

                {
                    errors?.submit &&
                    <p className={styles.errorMessage}>{errors.submit}</p>
                }
            </div>

            <p className={styles.toLogin}>Déja un compte ? <Link className={styles.seConnecter} href="/connexion">Se connecter</Link></p>
        </form>

    );
};

export default InscriptionForm;


