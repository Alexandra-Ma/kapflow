import Button from '@/app/Components/Button/Button';
import FlashMessage from '@/app/Components/FlashMessage/FlashMessage';
import CopyIcon from '@/app/Components/Icons/CopyIcon';
import { useTabContext } from '@/app/Context/TabContext';
import useAccount from '@/app/Hook/useAccount';
import stepStyle from '@/app/Sections/Main/Views/Kaps/Components/Steps/steps.module.css';
import { useState } from 'react';

const StepKap4 = ({ currentKap, onPreviousStep }) => {
    const { setProps } = useTabContext();
    const { account } = useAccount();
    const { kap, kapEdit } = currentKap;
    const [flashSettings, setFlashSettings] = useState({ isOpen: false, message: "", type: "info" });

    const link = `${process.env.NEXT_PUBLIC_APP_DOMAIN_URL}/kap/${kap.id}`;
    const iframe = `<iframe width="600px" height="800px" src='${link}?iframe=true'></iframe>`;
    const script = `<div id="kapform-${kap.id}"><script src="${process.env.NEXT_PUBLIC_APP_DOMAIN_URL}/assets/script/kapform.js" data-kapid="kapform-${kap.id}" data-account=${account.id}></script></div>`;

    const copyLinkToClipboard = (target) => {
        const targetToCopy = target === "iframe" ? iframe : target === "link" ? link : script;

        if (navigator.clipboard) {
            navigator.clipboard.writeText(targetToCopy)
                .then(() => setFlashSettings({ isOpen: true, message: `${target} copié(e)`, type: "success" }))
                .catch((err) => setFlashSettings({ isOpen: true, message: "Erreur lors de la copie du lien", type: "error" }));
        }
        else {
            const textArea = document.createElement('textarea');
            textArea.value = targetToCopy;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            setFlashSettings({ isOpen: true, message: `${target} copié(e)`, type: "success" })
        }
    };

    return (
        <div className={stepStyle.form}>
            <FlashMessage type={flashSettings.type} message={flashSettings.message} isOpen={flashSettings.isOpen} close={() => setFlashSettings({ ...flashSettings, isOpen: false })} />
            <div className={stepStyle.successMessage}>
                <h4>Bravo votre Kap {kapEdit ? "a été mis à jour" : "est créé "} 🥳</h4>
                <p className={stepStyle.inputInfo}>Partagez-le sans plus tarder.</p>
            </div>

            <div className={stepStyle.sectionForm}>
                <div className={`${stepStyle.kapCopy} ${stepStyle.relative}`}>
                    <p>{link}</p>
                    <CopyIcon color="rgb(126, 130, 153)" hoverColor="var(--black)" onClick={() => copyLinkToClipboard("link")} />
                </div>
            </div>

            <div className={stepStyle.sectionForm}>
                <label className={stepStyle.inputName}>Intégrez votre kap (iframe)</label>
                <div className={`${stepStyle.kapCopy} ${stepStyle.relative}`}>
                    <p>{iframe}</p>
                    <CopyIcon color="rgb(126, 130, 153)" hoverColor="var(--black)" onClick={() => copyLinkToClipboard("iframe")} />
                </div>
            </div>

            <div className={stepStyle.sectionForm}>
                <label className={stepStyle.inputName}>Intégrez votre kap (script) dans une balise avec l'id "kapform-{kap.id}"</label>
                <div className={`${stepStyle.kapCopy} ${stepStyle.relative}`}>
                    <p>{script}</p>
                    <CopyIcon color="rgb(126, 130, 153)" hoverColor="var(--black)" onClick={() => copyLinkToClipboard("script")} />
                </div>
            </div>

            <div className={`${stepStyle.containerBtn} }`}>
                <div className={stepStyle.btn}>
                    {/* <Button onClick={() => setProps({ newKap: false })}>Voir vos kaps</Button> */}
                </div>
                <div className={stepStyle.btn}>
                    <Button onClick={() => setProps({ newKap: false })}>Voir vos kaps</Button>
                </div>

            </div>

        </div >
    );
};

export default StepKap4;
