'use client'
import { AuthContext } from '@/app/Context/AuthContext';
import { useTabContext } from '@/app/Context/TabContext';
import StepKap1 from '@/app/Sections/Main/Views/Kaps/Components/Steps/StepKap1';
import StepKap2 from '@/app/Sections/Main/Views/Kaps/Components/Steps/StepKap2';
import StepKap3 from '@/app/Sections/Main/Views/Kaps/Components/Steps/StepKap3';
import StepKap4 from '@/app/Sections/Main/Views/Kaps/Components/Steps/StepKap4';
import { useContext, useEffect, useState } from 'react';
import EtapeItems from '../../Components/EtapeItems/EtapeItems';
import styles from './styles.module.css';

const CreatingKap = ({ kapEdit }) => {

    const { accountId } = useContext(AuthContext)
    const { props } = useTabContext();

    const [currentStep, setCurrentStep] = useState(1);
    const [kap, setKap] = useState()

    const isKapEdit = kapEdit?.id
    if (isKapEdit) kapEdit.accountId = accountId


    useEffect(() => {
        const kap = isKapEdit ? kapEdit : { account: accountId }
        setKap(kap)
        if (!isKapEdit) {
            setCurrentStep(1);
            setKap({ account: accountId })
        }
    }, [props]);

    const handleNextStep = () => {
        setCurrentStep(currentStep + 1);
    };

    const handlePreviewStep = () => {
        setCurrentStep(currentStep - 1);
    };

    const stepContent = [
        'Introduction',
        'Ressources',
        'Sms',
        'Lien',
    ];
    return (
        <div className={styles.containerCreatingKap}>
            <div className={styles.titleCreatingKap}>
                {
                    isKapEdit ?
                        <>
                            <h3>Modifier le Kap</h3>
                            <p>Insérer les informations pour modifier votre kap</p>
                        </>
                        :
                        <>
                            <h3>Nouveau Kap</h3>
                            <p>Insérer les informations pour créer votre kap</p>
                        </>
                }
            </div>
            <div className={styles.containerStep}>
                <div>
                    <EtapeItems currentStep={currentStep} setCurrentStep={setCurrentStep} stepContent={stepContent} />
                    {currentStep === 1 && <StepKap1 onNextStep={handleNextStep} onPreviousStep={handlePreviewStep} currentKap={{ kap, setKap, }} />}
                    {currentStep === 2 && <StepKap2 onNextStep={handleNextStep} onPreviousStep={handlePreviewStep} currentKap={{ kap, setKap, }} />}
                    {currentStep === 3 && <StepKap3 onNextStep={handleNextStep} onPreviousStep={handlePreviewStep} currentKap={{ kap, setKap, kapEdit }} />}
                    {currentStep === 4 && <StepKap4 onNextStep={handleNextStep} onPreviousStep={handlePreviewStep} currentKap={{ kap, setKap, kapEdit }} />}
                </div>
            </div>
        </div>
    );
};

export default CreatingKap;
