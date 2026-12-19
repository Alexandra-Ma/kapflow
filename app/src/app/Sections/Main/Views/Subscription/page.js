'use client'
import Config from '@/app-config';
import { StorageContext } from '@/app/Context/StorageContext';
import usePageModal from '@/app/Hook/PageModal/PageModal';
import { useModal } from '@/app/Hook/useModal';
import usePrice from '@/app/Hook/usePrice';
import ModalPayment from '@/app/Sections/ModalPayment/ModalPayment';
import { updateAccount } from '@/app/Services/accountService';
import { getPaks } from '@/app/Services/pakService';
import { subscribe } from '@/app/Services/subService';
import { useContext, useEffect, useState } from 'react';
import SubCard from './Components/SubCard/SubCard';
import styles from './styles.module.css';

const Subscription = ({ }) => {


    const [plans, setPlans] = useState([])
    const [pakToDisplay, setPakToDisplay] = useState(null)
    const { account, sendGetAccount } = useContext(StorageContext)
    const customModal = useModal(null); // for payment
    const pageModal = usePageModal()
    const [modalInfos, setModalInfos] = useState({
        view: "main",
        message: "Les contacts supplémentaires vous seront facturés de nouveau et le prélèvement mensuel sera réactivé.",
        title: "Réactivation de votre abonnement",
        confirmBtnContent: "Réactiver"
    })

    useEffect(() => {
        
        getPaks()
            .then((res) => {
                const packs = res ? res.sort((a, b) => {
                    if (a.name === "Free") return -1
                    if (b.name === "Free") return 1
                    return 0
                }) : []
                setPlans(packs)
                setPakToDisplay(res[res.length - 1])
            })
            .catch((err) => console.error(err))
    }, []);

    const isCurrentSub = (pak) => pak.name === account?.pak?.name && account?.pakStatus !== 'inactive'

    const onChangePlan = (pak) => {
        setPakToDisplay(pak)
        customModal.toggle()
    }

    const updateAccountStorage = () => {
        sendGetAccount()
    }

    const openReactiveSubModal = () => pageModal.toggle()

    const reactiveSub = async () => {
        setModalInfos({ ...modalInfos, view: "loading" })
        updateAccount(account.id, { pakStatus: 'active' })
            .then((res) => {
                updateAccountStorage()
                setModalInfos({ ...modalInfos, view: "success", message: "Votre abonnement a été réactivé avec succès. Vous pouvez désormais profiter de votre pak." })
            })
            .catch((err) => {
                console.error(err)
                setModalInfos({ ...modalInfos, view: "error", message: "Une erreur est survenue lors de la réactivation de votre abonnement. Veuillez réessayer plus tard." })
            })
    }

    const subscribeAccount = async () => {

        return subscribe(pakToDisplay?.id, pakToDisplay?.variation?._id)
            .then((res) => res)
            .catch((err) => { 
                console.error(err)
                throw err 
            })
    }

    const onClosePaymentModal = () => {
        customModal.toggle()
        sendGetAccount()
    }


    return (
        <div className={styles.containerSubsciption}>
            <pageModal.modal onConfirm={reactiveSub} view={modalInfos.view} title={modalInfos.title} message={modalInfos.message} />
            <customModal.Modal>
                <ModalPayment
                    onClose={onClosePaymentModal}
                    amount={pakToDisplay?.variation?.price ? pakToDisplay.variation.price : 0}
                    onPay={subscribeAccount}
                    onSuccessPayment={updateAccountStorage}
                >
                    <PakDescription pak={pakToDisplay} />
                </ModalPayment>
            </customModal.Modal>
            <div className={styles.headerSection}>
                <h3>Choisissez votre plan</h3>
                <div>
                    <p>Accélérez votre business avec kapflow.</p>
                    <p>Choisissez le plan le plus adapté à vos besoins.</p>
                </div>
            </div>
            <div className={styles.containerCards}>
                {
                    plans.map((plan, key) => (
                        <SubCard key={key} sub={plan} onChangePlan={onChangePlan} isCurrentSub={isCurrentSub(plan)} pakStatus={account?.pakStatus} currentPak={account.pak} onReactive={openReactiveSubModal} />
                    ))
                }
            </div>

        </div>
    );
};

export default Subscription;

// for modal
const PakDescription = ({pak}) => {

    const price = pak?.variation?.price || null
    const pakName = pak?.name || null
    const pakVariationName = pak?.variation?.name || null
    if(!price) throw new Error("PakDescription: price is required")
    if(!pakName) throw new Error("PakDescription: pakName is required")
    if(!pakVariationName) throw new Error("PakDescription: pakVariationName is required")

    const maxKaps = pak?.variation?.maxKaps || null
    const maxContacts = pak?.variation?.maxContacts || null

    const { formatPrice } = usePrice()

    const taxRate = Config.stripe.tax_percent
    const taxAmount = price * taxRate / 100 

    const priceWithTax = price + taxAmount

    return (
        <div className={styles.pakDescription}>
            <div className={styles.pakHeader}>
                <p className={styles.productName}>Pak {pakName} - {pakVariationName}</p>
                <h4 className={styles.col}>{formatPrice(priceWithTax, false)}</h4>
            </div>
            {/* <ul className={styles.pak}>
                {maxKaps && <li>{maxKaps} kaps</li>}
                {maxContacts && <li>{maxContacts} contacts capturés par mois</li>}
                <li>Dashboard de gestion</li>
            </ul> */}
            <div className={styles.price}>
                <div className={styles.rowGroup}>
                    <div className={styles.row}>
                        <div className={styles.col}>Pak {pakName} - {pakVariationName}</div>
                        <div className={styles.col}>{formatPrice(price, false)}</div>
                    </div>
                </div>

                <div className={`${styles.rowGroup} ${styles.border}`}>
                    <div className={styles.row}>
                        <div className={styles.col}>Sous-total</div>
                        <div className={styles.col}>{formatPrice(price, false)}</div>
                    </div>
                    <div className={styles.row}>
                        <div className={styles.col}>TVA ({taxRate}%)</div>
                        <div className={styles.col}>{formatPrice(taxAmount, false)}</div>
                    </div>
                </div>

                <div className={styles.rowGroup}>
                    <div className={styles.row}>
                        <div className={styles.col}>Montant total dû</div>
                        <div className={styles.col}>{formatPrice(priceWithTax, false)}</div>
                    </div>
                </div>

            </div>
        </div>
    )
}
