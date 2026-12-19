import Button from '@/app/Components/Button/Button';
import FlashMessage from '@/app/Components/FlashMessage/FlashMessage';
import Input from '@/app/Components/Input/Input';
import { StorageContext } from '@/app/Context/StorageContext';
import useAccount from '@/app/Hook/useAccount';
import stepStyle from '@/app/Sections/Main/Views/Kaps/Components/Steps/steps.module.css';
import { createKap, updateKap } from '@/app/Services/kapService';
import { useContext, useState } from 'react';


const StepKap3 = ({ onNextStep, currentKap, onPreviousStep }) => {

    const { kap, setKap, kapEdit } = currentKap
    const [errors, setErrors] = useState({})
    const [flashSettings, setFlashSettings] = useState({ isOpen: false, message: "", type: "info" });
    const { sendGetKaps } = useContext(StorageContext)
    const { pakFeatures } = useAccount()
    const hasSendernameFeature = pakFeatures?.find(pakFeat => (pakFeat.feature.name === 'sms_sendername' && pakFeat.isActive === true))

    const handleSenderNameChange = e => {
        setErrors({ ...errors, smsSenderName: null })
        setKap({ ...kap, smsSenderName: e.target.value })
    }

    const handleTargetInput = (e) => {
        setErrors((prevData) => ({ ...prevData, [e.target.name]: null }))
    }

    const submitKap = () => {
        const valid = validStep()

        const kapToSend = { ...kap }
        if (kapToSend?.connectors) {
            kapToSend.connectors = JSON.stringify(kapToSend.connectors)
        }
        if (valid) {
            const formData = new FormData();
            for (const name in kapToSend) {
                if (kapEdit) {
                    if (kapToSend[name] !== kapEdit[name])
                        formData.append(name, kapToSend[name]);
                }
                else {
                    formData.append(name, kapToSend[name]);
                }

            }
            if (!kap.id) {
                return createKap(formData)
                .then((res) => {
                    setKap(res)
                    onNextStep()
                    sendGetKaps()
                })
                .catch((err) => {
                    console.log("erreur", err)
                    setFlashSettings({ isOpen: true, message: "Erreur lors de la création du Kap", type: "danger" })
                })
            }
            return updateKap(kapToSend.id, formData).then(() => {
                onNextStep()
                sendGetKaps()
            })
        }
    }

    const validStep = () => {
        const kapSendername = kap?.smsSenderName || "";
        const isSmsSenderNameValid = kapSendername === "" || (typeof kapSendername === "string" && kapSendername.length <= 11);
        !isSmsSenderNameValid && setErrors((errors) => ({ ...errors, smsSenderName: "Nom d'expéditeur trop long (max 11 caractères)" }))

        return isSmsSenderNameValid;
    };

    return (
        <div className={stepStyle.form}>
<           FlashMessage type={flashSettings.type} message={flashSettings.message} isOpen={flashSettings.isOpen} close={() => setFlashSettings({...flashSettings, isOpen:false})}/>
            <div className={stepStyle.sectionForm}>
                <label className={stepStyle.inputName}>Nom de l'expéditeur du SMS </label>
                <Input
                    className={!hasSendernameFeature && stepStyle.notAllowed}
                    onChange={handleSenderNameChange}
                    onFocus={handleTargetInput}
                    type='text'
                    name='name'
                    placeholder='Exemple : Louis' value={kap?.smsSenderName || ""}
                    disabled={!hasSendernameFeature} />
                <div className={stepStyle.divInfo}>
                    {
                        hasSendernameFeature ? 
                        <p className={stepStyle.inputInfo}>Vous pouvez renseigner maximum 11 caractères.</p>
                        :
                        <>
                            <p className={`${stepStyle.inputInfo} ${stepStyle.toSub}`}>Votre abonnement actuel ne vous permet pas d'accéder à cette fonctionnalité. <span onClick={() => changeTab("Abonnement")}>Changer d'abonnement</span></p>
                            <p className={stepStyle.inputInfo}>Le nom par défaut de l'expéditeur est 38150</p>
                        </>
                    }
                </div>

                <p className={stepStyle.errorMessage}>{errors.smsSenderName}</p>
            </div>

            <div className={stepStyle.containerBtn}>
                <div className={stepStyle.btn}>
                    <Button onClick={onPreviousStep} variant="buttonSecondary">
                        Retour
                    </Button>
                </div>
                <div className={stepStyle.btn}>
                    <Button onClick={submitKap}>
                        Continuer
                    </Button>
                </div>
            </div>

        </div>
    );
};

export default StepKap3;


