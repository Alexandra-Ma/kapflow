import BankCardForm from '@/app/Components/BankCardForm/BankCardForm';
import BankCardInfos from '@/app/Components/BankCardInfo/BankCardInfos';
import Button from '@/app/Components/Button/Button';
import { StorageContext } from '@/app/Context/StorageContext';
import usePageModal from '@/app/Hook/PageModal/PageModal';
import { deleteSource, getSourceInfos } from '@/app/Services/stripeService';
import { useContext, useEffect, useState } from 'react';
import styles from './styles.module.css';

const MethodPayment = () => {

    const { account, sendGetAccount } = useContext(StorageContext);

    const [isEditing, setIsEditing] = useState(false);
    const [cardInfos, setCardInfos] = useState(null);
    const [isLoaded, setIsLoaded] = useState(false);
    const [modalInfos, setModalInfos] = useState({
        view:"main", 
        message:"Confirmez-vous la suppression de votre carte de paiement ?", 
        title:"Carte de paiement",
        confirmBtnContent:"Je supprime ma carte"
    })

    const pageModal = usePageModal()

    useEffect(() => {fetchData()}, [account]);

    const fetchData = async () => {
        if(account && account.stripeCustomerId)
            getSourceInfos()
            .then(res => {
                setCardInfos(res.card)
                setIsLoaded(true)
            })
            .catch(err => setIsLoaded(true))
        else setIsLoaded(true)
    };

    const handleEditButtonClick = () => setIsEditing(true);
    
    const handleCancelEdit = () => setIsEditing(false);

    const handleSubmitSuccess = () => setIsEditing(false)

    const removeCard = () => {
        setModalInfos({...modalInfos, 
            view:"main",
            message:"Confirmez-vous la suppression de votre carte de paiement ?", 
            title:"Carte de paiement",
            confirmBtnContent:"Je supprime ma carte"})
        pageModal.toggle()
    }

    const confirmRemoveCard = () => {
        setModalInfos({...modalInfos, view:"loading"})
        deleteSource()
        .then(res => {
            sendGetAccount()
            setCardInfos(null)
            setModalInfos({...modalInfos, view:"success", message:"Votre carte de paiement a bien été supprimée."})
        })
        .catch(err => {
            console.error(err)
            setModalInfos({view:"fail", message:"Il y a eu une erreur lors de la suppression de votre carte"})
        })
    }
   
    return (
        <div className={styles.container}>
            <pageModal.modal 
                title={modalInfos.title}
                message={modalInfos.message} 
                view={modalInfos.view} 
                onConfirm={confirmRemoveCard} 
                confirmBtnContent={modalInfos.confirmBtnContent}
            />
            <div className={styles.headerCard}>
                <h5>Méthode de paiement</h5>
            </div>
            {
                isLoaded && 
                <div className={styles.cardInfosContainer}>
                {
                    isEditing ?
                    <MethodPaymentForm handleSubmitSuccess={handleSubmitSuccess} handleCancelEdit={handleCancelEdit}/> :
                    <MethodPaymentInfos handleEditButtonClick={handleEditButtonClick} cardInfos={cardInfos} handleDeleteCard={removeCard}/>
                }
            </div>
            }

        </div>
    );
};

export default MethodPayment;


const MethodPaymentInfos = ({handleEditButtonClick, cardInfos, handleDeleteCard}) => {
    const { account } = useContext(StorageContext);
    
    const kapName = account?.pak?.name;

    return (
    
    <div className={styles.cardInfos}>
    
        <div className={styles.card}>
            {cardInfos ? <BankCardInfos cardInfos={cardInfos} /> : <div className={styles.noCard}>Aucune méthode de paiement enregistrée</div>}
        </div>
        
        <div className={styles.cardActionsBtn}>
            {
                kapName === "Free" && cardInfos &&
                <div className={styles.btn}>
                    <Button onClick={handleDeleteCard}>Supprimer</Button>
                </div>
            }
            <div className={styles.btn}>
                <Button onClick={handleEditButtonClick}>{cardInfos ? "Modifier" : "Ajouter"}</Button>
            </div>
        </div>
    </div>
    
    )
}

const MethodPaymentForm = ({handleSubmitSuccess, handleCancelEdit}) => {

    return (
    <div className={styles.formContainer}>
        <BankCardForm onSubmitSuccess={handleSubmitSuccess} />
        <div className={styles.btn}>
            <Button onClick={handleCancelEdit}>
                Annuler la modification
            </Button>
        </div>
    </div>
    )
}
