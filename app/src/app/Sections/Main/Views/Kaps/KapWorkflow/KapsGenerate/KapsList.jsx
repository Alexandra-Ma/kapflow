
'use client'
import FlashMessage from '@/app/Components/FlashMessage/FlashMessage';
import CrossMark from '@/app/Components/Icons/CrossMark';
import { StorageContext } from '@/app/Context/StorageContext';
import { useTabContext } from '@/app/Context/TabContext';
import pageModal from '@/app/Hook/PageModal/PageModal';
import Table from '@/app/Sections/Main/Components/Table/Table';
import { deleteKap } from '@/app/Services/kapService';
import arrowIconBlack from '@assets/icons/arrow-up-right-from-square-solid-b.svg';
import arrowIconGrey from '@assets/icons/arrow-up-right-from-square-solid.svg';
import penIconBlack from '@assets/icons/pen-solid-b.svg';
import penIconGrey from '@assets/icons/pen-solid.svg';
import sendIconBlack from '@assets/icons/send-backward-solid-b.svg';
import sendIconGrey from '@assets/icons/send-backward-solid.svg';
import Link from 'next/link';
import { useContext, useEffect, useState } from 'react';
import styles from './styles.module.css';

const KapsList = () => {

    const { kaps, sendGetKaps, account } = useContext(StorageContext)
    const { setProps } = useTabContext();
    const deleteModal = pageModal();

    const [modalSettings, setModalSettings] = useState();
    const [flashSettings, setFlashSettings] = useState({ isOpen: false, message: "", type: "info" });

    useEffect(() => {
        sendGetKaps()
    }, []);

    const updateKap = (kap) => setProps({ createMode: true, kapEdit: kap });

    const askDeleteKap = (kap) => {
        setModalSettings({
            view: "main",
            title: "Supprimer un kap",
            message: "Êtes-vous sûr de vouloir supprimer ce kap ?",
            item: kap
        })
        deleteModal.toggle()
    }

    const confirmDeleteKap = () => {
        deleteKap(modalSettings.item.id)
            .then(() => {
                setModalSettings({ view: "success", title: "Succès", message: "Le kap a été supprimé avec succès" })
                sendGetKaps()
            })
            .catch(() => {
                setModalSettings({ view: "fail", title: "Erreur", message: "Une erreur est survenue lors de la suppression du kap" })
            })
    }

    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: '2-digit', day: '2-digit' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }

    const copyLink = kap => {
        if (kap) setFlashSettings({ type: "success", message: `Le lien vers ${kap.name} a bien copié ! Utilisez Ctrl+v pour coller`, isOpen: true })
        else setFlashSettings({ type: "danger", message: "Une erreur est survenue lors de la copie du lien", isOpen: true })
    }

    const kapsList = kaps && kaps.map(kap => {
        return {
            ...kap,
            views: kap?.views || 0,
            createdAt: formatDate(kap.createdAt),
            leadsNumber: kap.contacts?.length || 0,
            actions: <ActionsButtons kap={kap} updateKap={updateKap} deleteKap={askDeleteKap} copyLink={copyLink} />
        }
    })

    const tableData = {
        "KAP": "name",
        "CRÉE LE": "createdAt",
        "VUES": "views",
        "LEAD(S) CAPTURÉ(S)": "leadsNumber",
        "ACTION(S)": "actions"
    }

    return (
        <div className={styles.kapGenerateContent}>
            <FlashMessage message={flashSettings.message} type={flashSettings.type} isOpen={flashSettings.isOpen} close={() => setFlashSettings({ ...flashSettings, isOpen: false })} />
            <deleteModal.modal view={modalSettings?.view} title={modalSettings?.title} message={modalSettings?.message} confirmBtnContent="Supprimer définitivement" onConfirm={confirmDeleteKap} />
            <div className={styles.kapContent}>
                <div className={styles.titleContent}>
                    <h2>Vos kaps</h2>
                </div>

                <Table tableData={tableData} items={kapsList}></Table>
                {
                    !kaps?.length &&
                    <div className={styles.messageKap}>
                        <p>Aucun kap créé</p>
                        <p>Créez votre premier kap pour débuter</p>
                    </div>
                }
            </div>
        </div >
    );
};
export default KapsList;

const ActionsButtons = ({ kap, updateKap, deleteKap, copyLink }) => {

    const [penIcon, setPenIcon] = useState(penIconGrey.src);
    const [sendIcon, setSendIcon] = useState(sendIconGrey.src);
    const [arrowIcon, setArrowIcon] = useState(arrowIconGrey.src);

    const copyLinkToClipboard = (e) => {

        const kapId = e.currentTarget.id;

        const link = `${process.env.NEXT_PUBLIC_APP_DOMAIN_URL}/kap/${kapId}`
        if (navigator.clipboard) {
            navigator.clipboard.writeText(link)
                .then(() => copyLink(kap))
                .catch((err) => copyLink(false));
        }
        else {
            const textArea = document.createElement('textarea');
            textArea.value = link;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            copyLink(kap)
        }
    };

    return <div className={styles.action}>
        <button
            id={kap.id}
            onClick={() => updateKap(kap)}
            onMouseEnter={() => setPenIcon(penIconBlack.src)}
            onMouseLeave={() => setPenIcon(penIconGrey.src)}>
            <img src={penIcon} />
        </button>
        <button
            id={kap.id}
            onClick={copyLinkToClipboard}
            onMouseEnter={() => setSendIcon(sendIconBlack.src)}
            onMouseLeave={() => setSendIcon(sendIconGrey.src)}>
            <img src={sendIcon} />
        </button>
        <Link
            target="_blank"
            href={`${process.env.NEXT_PUBLIC_APP_DOMAIN_URL}/kap/${kap?.id || '#'}`}>
            <button
                onMouseEnter={() => setArrowIcon(arrowIconBlack.src)}
                onMouseLeave={() => setArrowIcon(arrowIconGrey.src)}>
                <img src={arrowIcon} />
            </button>
        </Link>
        <button className={styles.delBtn} onClick={() => deleteKap(kap)}>
            <CrossMark color="rgb(126, 130, 153)" hoverColor="var(--darkGrey)" size={15} />
        </button>
    </div>
}
