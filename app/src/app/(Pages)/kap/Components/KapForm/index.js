'use client'

import Button from '@/app/Components/Button/Button';
import Input from '@/app/Components/Input/Input';
import Loader from '@/app/Components/Loader/Loader';
import Logo from '@/app/Sections/Header/Components/Logo';
import { createContactKap } from '@/app/Services/contactService';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import 'react-phone-number-input/style.css';
import styles from './styles.module.css';

const KapForm = ({ kap, accountId, iframe }) => {

    const router = useRouter()
    const [phoneNumber, setPhoneNumber] = useState()
    const [errors, setErrors] = useState({})
    const [isLoading, setIsloading] = useState(false) // handles the submit btn to prevent multiple clicks

    const sendForm = (e) => {
        e.preventDefault()

        const formFields = Object.values(e.target).reduce((fields, field) => {
            if (field.name) {
                fields[field.name] = field.value;
            }
            return fields;
        }, {});
        formFields.phoneNumber = phoneNumber === undefined ? null : phoneNumber

        if(!isFormValid(formFields)) return
        const kapContact = { firstname: firstname.value, lastname: lastname.value, email: email.value, phone: phoneNumber, kap: kap.id, account: accountId }

        setIsloading(true)

        createContactKap(kapContact)
        .then((res) => {
            router.push(`/thanks/${kap.id}?firstname=${firstname.value}&lastname=${lastname.value}&ressourceName=${kap.ressourceName}`)
        })
        .catch((err) => {
            setErrors({...errors,main: "Il y a eu une erreur lors de l'envoi du formulaire, veuillez réessayer ultérieurement"})
            setIsloading(false)
            console.error(err)
        })
    }

    const isFormValid = formFields => {

        let isValid = true;

        for (const input in formFields) {
            if (!formFields[input]  || formFields[input] === undefined ) {
                setErrors((prevData) => ({ ...prevData, [input]: "Ce champ est requis" }));
                isValid = false;
            }
        }

        if(formFields.email) {
            const mailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            const isMailValid = mailRegex.test(formFields.email)
            if(!isMailValid) {
                setErrors({...errors, email: "Ce format de mail n'est pas valide"})
                isValid == false
            }
        }

        if(formFields?.phoneNumber) {
            const isPhoneValid = formFields.phoneNumber ? isValidPhoneNumber(formFields.phoneNumber) : false
            if (!isPhoneValid) {
                setErrors({...errors, phoneNumber: "Ce numéro de téléphone n'est pas valide"})
                isValid == false
            }
        }

        return isValid
    }

    const resetError = e => {
        setErrors({...errors, main: "", [e.target.name]: ""})
    }

    return (

        <form onSubmit={sendForm}>
            <div className={`${styles.containerForm} ${!iframe && styles.handleWidth}` }>
                <div className={styles.containerHeaderForm}>
                    <img src={kap.logoUrl} />
                    <p>Remplissez le formulaire pour accéder à {kap.ressourceName}</p>
                    <p>Attention vous allez recevoir le lien par SMS ▽</p>
                </div>
                <div className={styles.containerContentForm}>
                    <div>
                        <Input type='text' id='firstname' name='firstname' placeholder='Votre prénom *' onFocus={resetError} />
                        <p className={styles.errorMessage}>{errors?.firstname || ''}</p>
                    </div>
                    <div>
                        <Input type='text' id='lastname' name='lastname' placeholder='Votre nom *'  onFocus={resetError} />
                        <p className={styles.errorMessage}>{errors?.lastname || ''}</p>
                    </div>
                    <div>
                        <Input type='text' id='email' name='email' placeholder='Adresse e-mail *'  onFocus={resetError} />
                        <p className={styles.errorMessage}>{errors?.email || ''}</p>
                    </div>
                    <div>
                        <div className={styles.inputTelFlag}>
                            <PhoneInput
                                placeholder="Numéro de téléphone*"
                                defaultCountry="FR"
                                value={phoneNumber}
                                onChange={setPhoneNumber} 
                                name="phoneNumber"
                                onFocus={resetError}
                            />
                        </div>
                        <p className={styles.errorMessage}>{errors?.phoneNumber || ''}</p>
                    </div>
                    {
                        !isLoading ? 
                        <div>
                        <Button disabled={isLoading}>Recevoir par SMS</Button>
                        <p className={styles.errorMessage}>{errors?.main || ''}</p>
                        </div>
                        :
                        <div>
                            <Loader options={{noFullPage: true}} />
                        </div>
                    }

                </div>
                <a href="https://kapflow.fr" target="_blank" rel="noreferrer" className={styles.mark}>
                    <Logo size={50} />
                    <p>Powered by Kapflow</p>
                </a>
            </div>
        </form>

    );
};

export default KapForm;
