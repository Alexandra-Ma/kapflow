
import Button from '@/app/Components/Button/Button';
import { StorageContext } from '@/app/Context/StorageContext';
import { useTabContext } from '@/app/Context/TabContext';
import usePageModal from '@/app/Hook/PageModal/PageModal';
import useAccount from '@/app/Hook/useAccount';
import usePrice from '@/app/Hook/usePrice';
import StatusTag from '@/app/Sections/Main/Components/StatusTag/StatusTag';
import ProgressBar from '@/app/Sections/Sidebar/Components/ProgressBar/ProgressBar';
import { updateAccount } from '@/app/Services/accountService';
import { unsubscribe } from '@/app/Services/subService';
import { useContext, useState } from 'react';
import styles from './styles.module.css';


const Profil = () => {

    const { kaps, account, sendGetAccount } = useContext(StorageContext)
    const {isUnpaidInvoices} = useAccount()
    const { changeTab } = useTabContext()
    const { formatPrice } = usePrice()
    const cancelSubModal = usePageModal()
    const [modalInfos, setModalInfos] = useState({
        view: "main",
        message: "Êtes-vous sur de vouloir annuler votre abonnement ? Vous ne pourrez plus créer de contacts additionnels.",
        title: "Résiliation de votre abonnement",
        confirmBtnContent: "Arrêter mon abonnement"
    })

    const { name: pakName } = account?.pak || {};
    const { price: pakPrice, maxContacts: pakMaxContacts } = account?.pak?.variation || {};

    // display variables
    const numOfKaps = kaps?.length || 0;
    const maxKaps = account?.pak?.variation?.maxKaps || 1;
    const numOfContactsInMonth = account?.monthContactCount > pakMaxContacts ? pakMaxContacts : account?.monthContactCount > 0 ? account?.monthContactCount : 0;
    const numOfAdditionalContacts = account?.monthContactCount > pakMaxContacts ? account?.monthContactCount - pakMaxContacts : 0;
    const adjustedPakPrice = formatPrice(pakPrice || 0)
    const tagName = getTagName()

    const handleUpgrade = () => changeTab('Abonnement')

    const cancelSub = () => {
        setModalInfos({ ...modalInfos, view: "loading" })
        unsubscribe()
            .then(() => {
                sendGetAccount()
                setModalInfos({ ...modalInfos, view: "success", message: "Votre abonnement a bien été résilié. Si vous avez des contacts supplémentaires à facturer, ils seront prélevés lors de la date anniversaire" })
            })
            .catch(err => {
                setModalInfos({ ...modalInfos, view: "success", message: "Il y a eu un problème durant la résiliation de votre abonnement. Veuillez réessayer plus tard ou contacter le support par mail" })
            })
    }

    const handleReactive = () => {
        updateAccount(account.id, { pakStatus: 'active' })
            .then(() => sendGetAccount())
            .catch(() => { })
    }

    function getTagName(){
        let tagName = ""
        if(account?.pakStatus === "active" && !isUnpaidInvoices) tagName = "actif"
        else if(account?.pakStatus === "active" && isUnpaidInvoices) tagName = "suspendu"
        else if(account?.pakStatus === "paused") tagName = "en pause"
        else tagName = null
        return tagName
    }

    const tagStyle = (tagName) => {
        let style = "";

        switch(tagName){
            case "actif":
                style = "success"
                break;
            case "suspendu":
                style = "danger"
                break;
            case "en pause":
                style = "warning"
                break;
            default:
                style = "success"
        }
        return style
    }

    return (
        <div className={styles.container}>
            <cancelSubModal.modal onConfirm={cancelSub} view={modalInfos.view} title={modalInfos.title} message={modalInfos.message} confirmBtnContent={modalInfos.confirmBtnContent} />
            {
                account?.pakStatus === "inactive" ?
                    <div className={styles.inactiveSub}>
                        <p>Aucun abonnement actif</p>
                        <Button onClick={handleUpgrade}>
                            Choisir un abonnement
                        </Button>
                    </div>
                    :
                    <>
                        <div className={styles.headerProfil}>
                            <div className={styles.pakname}>
                                {pakName}
                                {tagName && <StatusTag text={tagName} theme={tagStyle(tagName)} />}
                            </div>
                            <p>{adjustedPakPrice} /mois <span className={styles.ttc}>(TTC)</span></p>
                        </div>

                        {/* progress bars */}
                        <div className={styles.progressBars}>
                            <div className={styles.progressGroup}>
                                <div className={styles.progressDescription}>
                                    <p>Kap(s)</p>
                                    <p>{numOfKaps}/{maxKaps}</p>
                                </div>
                                <ProgressBar percent={numOfKaps / maxKaps * 100} />
                            </div>

                            <div className={styles.progressGroup}>
                                <div className={styles.progressDescription}>
                                    <p>Lead(s)</p>
                                    <p>{numOfContactsInMonth}/{pakMaxContacts}</p>
                                </div>
                                <ProgressBar percent={numOfContactsInMonth / pakMaxContacts * 100} />
                            </div>
                        </div>

                        {/* buttons */}
                        <div className={styles.containerBtn}>
                            {
                                account?.pakStatus === "active" &&
                                <div className={styles.btnCancel}>

                                    <Button variant="buttonSecondary" onClick={() => cancelSubModal.toggle()}>
                                        Annuler
                                    </Button>

                                </div>
                            }
                            {
                                account?.pakStatus === "active" && account.pak.name === "Free" &&
                                <div className={styles.btnUpgrade}>
                                    <Button onClick={handleUpgrade}>
                                        Upgrade
                                    </Button>
                                </div>
                            }
                            {
                                account?.pakStatus === "paused" &&
                                <div className={styles.btnUpgrade}>
                                    <Button onClick={handleReactive}>
                                        Réactiver
                                    </Button>
                                </div>
                            }
                        </div>
                    </>
            }
        </div>
    );
};

export default Profil;
