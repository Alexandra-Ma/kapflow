import { StorageContext } from '@/app/Context/StorageContext';
import { updateAccount } from '@/app/Services/accountService';
import { createCustomer } from '@/app/Services/stripeService';
import { CardCvcElement, CardExpiryElement, CardNumberElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useContext, useEffect, useState } from 'react';
import Button from '../Button/Button';
import Input from '../Input/Input';
import styles from './styles.module.css';

const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY);

const BankCardForm = ({onSubmitSuccess}) => {
    
    const handleSubmit = (result) => onSubmitSuccess(result)
    
    return (
        <div className={styles.bankCardForm}>
            <Elements stripe={stripePromise}>
                <CheckoutForm  onSubmitSuccess={handleSubmit}/>
            </Elements>
        </div>
    )
}

const CheckoutForm = ({onSubmitSuccess, onSubmitFailed}) => {
    const stripe = useStripe();
    const elements = useElements();

    const { account, sendGetAccount } = useContext(StorageContext)

    const [billingInfos, setBillingInfos] = useState({
        invoicingName: "",
        address:  "",
        postalCode:  "",
        city:  "",
        country:  "",
        phone:  "",
        vatNumber:  "",
    });
    const [isSavingData, setIsSavingData] = useState(false);
    const [cardErrorMessage, setCardErrorMessage] = useState("");

    useEffect(() => {
        const billingInfosKeys = Object.keys(billingInfos);
        const updatedBillingInfos = {};
        
        billingInfosKeys.forEach(key => {
            updatedBillingInfos[key] = account ? account[key] || "" : "";
        });
        setBillingInfos(updatedBillingInfos);
    }, [account])


    const handleChange = (e) => {
        setCardErrorMessage("")
        setBillingInfos({...billingInfos, [e.target.name]: e.target.value})
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        setIsSavingData(true)

        if (!stripe || !elements) {
            setCardErrorMessage("Stripe.js has not loaded yet. Make sure to disable your ad blocker if you have one.");
            return;
        }

        const ownerInfo = {
            owner: {
                name: billingInfos.invoicingName,
                address: {
                    line1: billingInfos.address?.trim(),
                    city: billingInfos.city?.trim(),
                    postal_code: billingInfos.postalCode?.trim(),
                    country: billingInfos.country?.trim(),
                },
                email: account.email,
            },
        };

        const cardNumberElement = elements.getElement(CardNumberElement);
        const cardExpiryElement = elements.getElement(CardExpiryElement);
        const cardCvcElement = elements.getElement(CardCvcElement);

        if (!cardNumberElement || !cardExpiryElement || !cardCvcElement) {
            setCardErrorMessage("Veuillez remplir les informations de la carte.");
            setIsSavingData(false);
            return;
        }

        const result = await stripe.createSource(cardNumberElement, ownerInfo);
        
        if (result.error) {
            setCardErrorMessage(result.error.message || 'Une erreur est survenue')
            setIsSavingData(false)

        } 
        else {
            billingInfos.source = result.source.id
            billingInfos.vatNumber = billingInfos.vatNumber || ""

            createCustomer(billingInfos)
            .then(res => {
                updateAccount(account.id, billingInfos)
                onSubmitSuccess(res)
                setIsSavingData(false)
                sendGetAccount()
            })
            .catch(error => {
                console.error(error)
                setCardErrorMessage(error.message || 'Une erreur est survenue')
                setIsSavingData(false)
            })
        }
    };

    return (
        <form onSubmit={handleSubmit} className={styles.containerForm}>
            <div className={styles.cardContainer}>
                <CardSection/>
                {cardErrorMessage && <p className={styles.errorMessage}>{cardErrorMessage}</p>}
            </div>
            
            <div className={styles.inputs}>
                <div className={styles.inputGroup}>
                    <Label>Informations de facturation</Label>
                    <Input 
                        name='invoicingName' 
                        placeholder="Nom complet" 
                        type="text" 
                        required 
                        value={billingInfos.invoicingName} 
                        onChange={handleChange} />
                </div>

                <div className={styles.inputGroup}>
                    {/* <Label>Adresse de facturation *</Label> */}
                    <Input 
                        name='address' 
                        placeholder="Adresse de facturation *" 
                        type="text" 
                        required 
                        value={billingInfos.address} 
                        onChange={handleChange} />
                </div>

                <div className={styles.inputGroup}>
                    {/* <Label>Code postal *</Label> */}
                    <Input 
                        name='postalCode' 
                        placeholder="Code postal *" 
                        type="text" 
                        required 
                        value={billingInfos.postalCode} 
                        onChange={handleChange}/>
                </div>

                <div className={styles.inputGroup}>
                    {/* <Label>Ville *</Label> */}
                    <Input 
                        name='city' 
                        placeholder="Ville *" 
                        type="text" 
                        required 
                        value={billingInfos.city} 
                        onChange={handleChange} />
                </div>

                <div className={styles.inputGroup}>
                    {/* <Label>Pays *</Label> */}
                    <Input 
                        name='country' 
                        placeholder="Pays *" 
                        type="text" 
                        required 
                        value={billingInfos.country} 
                        onChange={handleChange} />
                </div>
                    
                <div className={styles.inputGroup}>
                    {/* <Label>Numéro de téléphone *</Label> */}
                    <Input 
                        name='phone' 
                        placeholder="Numéro de téléphone *" 
                        type="text" 
                        required 
                        value={billingInfos.phone} 
                        onChange={handleChange} />
                </div>

                <div className={styles.inputGroup}>
                    {/* <Label>Numéro de TVA (optionnel)</Label> */}
                    <Input 
                        name='vatNumber' 
                        placeholder="Numéro de TVA (optionnel)" 
                        type="text" 
                        value={billingInfos.vatNumber} 
                        onChange={handleChange} />
                </div>
            
            </div>

            <div className={styles.btnContainer}>
                <Button className={styles.formSubmitBtn} disabled={isSavingData}>{isSavingData ? "Chargement..." : "Enregistrer les informations de paiement"}</Button>
                {/* <Button className={styles.formSubmitBtn} disabled={isSavingData}>Chargement...</Button> */}
            </div>
        </form>
    );
}

const CardSection = () => {

    const style = {
        base: {
            iconColor: '#A1A5B7',
            color: '#000',
            fontWeight: '500',
            fontFamily: 'Roboto, Open Sans, Segoe UI, sans-serif',
            fontSize: '16px',
            fontSmoothing: 'antialiased',
            ':-webkit-autofill': {
                color: '#A1A5B7',
            },
            '::placeholder': {
                color: '#A1A5B7',
            },
        },
        invalid: {
            iconColor: '#d64f4f',
            color: '#d64f4f',
        },
    };
    return (
        <div className={styles.cardSection}>
            <Label>Informations de la carte</Label>
            <div className={styles.cardElements}>
                <div>
                    <CardNumberElement options={{ style: style, showIcon:true }} />
                </div>
                <div>
                    <CardExpiryElement options={{ style }} />
                </div>
                <div>
                    <CardCvcElement options={{ style }} />
                </div>
            </div>
        </div>
    );
};

const Label = (props) => {
    return <p {...props} className={styles.label}>{props.children}</p>
}

export default BankCardForm;