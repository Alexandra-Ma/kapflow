import Config from '@/app-config';
import Button from '@/app/Components/Button/Button';
import Pencil_s from '@/app/Components/Icons/Pencil_s';
import Input from '@/app/Components/Input/Input';
import PicturePreview from '@/app/Components/PicturePreview/PicturePreview';
import { useFacebookContext } from '@/app/Context/FacebookContext';
import { useNewKapContext } from '@/app/Context/NewKapContext';
import { useTabContext } from '@/app/Context/TabContext';
import useAccount from '@/app/Hook/useAccount';
import useFacebook from '@/app/Hook/useFacebook';
import stepStyle from '@/app/Sections/Main/Views/Kaps/Components/Steps/steps.module.css';
import { getLeadgenForms } from '@/app/Services/facebook';
import globalStyles from '@/app/styles/globals.module.css';
import { useEffect, useState } from 'react';
import FacebookView from '../FacebookView/FacebookView';
const StepKap1 = ({ onNextStep, currentKap }) => {

    const { kap, setKap } = currentKap
    const { newKap, changeNewKap } = useNewKapContext()
    const { changeTab } = useTabContext();
    const [kapName, setKapName] = useState(kap?.name || '');
    const [errors, setErrors] = useState({})

    const { fbUser, pageslist } = useFacebookContext()
    const { getPages } = useFacebook()
    const { pakFeatures } = useAccount()
    const [leadgenForms, setLeadgenForms] = useState()

    const hasFacebookFeature = pakFeatures?.find(pakFeat => (pakFeat.feature.name === 'facebook' && pakFeat.isActive === true))
    const hasWebhook = pakFeatures?.find(pakFeat => (pakFeat.feature.name === 'webhook' && pakFeat.isActive === true))

    useEffect(() => {
        changeNewKap(false)
        setKapName(kap?.name || '')
        if (!kap?.name) setErrors((errors) => ({ ...errors, name: null }))
        if (!kap?.logoUrl) setErrors((errors) => ({ ...errors, logoUrl: null }))
        if (!kap?.bgUrl) setErrors((errors) => ({ ...errors, bgUrl: null }))
        if (!kap?.connectors?.facebook) {
            setErrors((errors) => ({ ...errors, facebookPage: null }))
            setErrors((errors) => ({ ...errors, facebookForm: null }))
            setErrors((errors) => ({ ...errors, facebookPhone: null }))
            setErrors((errors) => ({ ...errors, facebookFirstname: null }))
        }


    }, [newKap]);

    useEffect(() => {
        setKapName(kap?.name || '')
    }, [currentKap]);


    const handleChange = (e) => {
        if (e.target.name === 'name') {
            setKap({ ...kap, name: e.target.value })
            setKapName(e.target.value)
        }

        if (e.target.name === 'logoUrl' && e.target.value) {
            setErrors({ ...errors, logoUrl: null })
            checkSize('logoUrl', e.target.files[0], Config.files.imgMaxSize.small)
            setKap({ ...kap, logoUrl: e.target.files[0] })
            e.target.value = null;
        }

        if (e.target.name === 'bgUrl' && e.target.value) {
            setErrors({ ...errors, bgUrl: null })
            checkSize('bgUrl', e.target.files[0], Config.files.imgMaxSize.large)
            setKap({ ...kap, bgUrl: e.target.files[0] })
            e.target.value = null;
        }
        if (e.target.name === 'webhook') {
            let value = e.target.value
            if (value.length <= 0) value = null
            setKap({ ...kap, webhook: value })
        }
    }

    const handleContinue = () => {
        const valid = validStep()
        if (valid) onNextStep()
    }
    const handleTargetInput = (e) => {
        setErrors((prevData) => ({ ...prevData, [e.target.name]: null }))
    }

    const checkSize = (name, file, maxSize) => {
        const validSize = file.size < maxSize
        if (!validSize)
            setErrors({ ...errors, [name]: `Votre fichier est supérieur à la taille maximale autorisée. (${convertToMo(maxSize)} mo)` })
    }

    const validStep = () => {
        const isNameValid = !!kap.name;
        !kap.name && setErrors((errors) => ({ ...errors, name: "Veuillez renseigner un titre" }))

        const isLogoUrlValid = !!kap.logoUrl;
        !kap.logoUrl && setErrors((errors) => ({ ...errors, logoUrl: "Veuillez ajouter un logo" }))

        const isBgUrlValid = !!kap.bgUrl;
        !kap.bgUrl && setErrors((errors) => ({ ...errors, bgUrl: "Veuillez ajouter une image d'arrière plan" }))

        let isFirstnameValid = true
        let isPhoneValid = true
        let isPageValid = true
        let isFormValid = true

        if (kap?.connectors?.facebook) {

            isPageValid = !!kap.connectors.facebook.facebookPageId
            !isPageValid && setErrors((errors) => ({ ...errors, facebookPage: "Veuillez choisir une page" }))

            if (isPageValid) {
                isFormValid = !!kap.connectors.facebook.form_id
                !isFormValid && setErrors((errors) => ({ ...errors, facebookForm: "Veuillez choisir un formulaire" }))
                if (isFormValid) {
                    isFirstnameValid = !!kap.connectors.facebook?.mapping?.firstname
                    !isFirstnameValid && setErrors((errors) => ({ ...errors, facebookFirstname: "Veuillez choisir un champ pour le prénom" }))

                    isPhoneValid = !!kap.connectors.facebook?.mapping?.phone
                    !isPhoneValid && setErrors((errors) => ({ ...errors, facebookPhone: "Veuillez choisir un champ pour le téléphone" }))
                }

            }






        }

        const noErrors = !errors?.logoUrl && !errors.bgUrl
        const facebookNoErrors = isFirstnameValid && isPhoneValid && isPageValid && isFormValid

        return isNameValid && isLogoUrlValid && isBgUrlValid && facebookNoErrors && noErrors;
    };

    return (
        <div className={stepStyle.form}>

            <div className={stepStyle.sectionForm}>
                <label className={stepStyle.inputName}>Titre de votre Kap <span className={stepStyle.redAsterisk}>*</span></label>
                <Input onChange={handleChange} onFocus={handleTargetInput} type='text' name='name' placeholder='Exemple : Génération de leads - Ebook 101' value={kapName} />
                <p className={stepStyle.errorMessage}>{errors.name}</p>
            </div>
            <div className={stepStyle.sectionForm}>
                <p className={stepStyle.inputName}>Logo <span className={stepStyle.redAsterisk}>*</span></p>

                <div className={stepStyle.imgContainer}>
                    <div className={stepStyle.relative}>
                        <Input className={stepStyle.inputFile} onChange={handleChange} type="file" id='logo' name='logoUrl' accept="image/png, image/jpeg" />
                        {
                            kap?.logoUrl && <DisplayFile file={kap.logoUrl} style={stepStyle.logoPreview} />
                        }

                        <label className={kap?.logoUrl ? stepStyle.editFile : globalStyles.buttonSecondary} htmlFor='logo'>
                            {kap?.logoUrl ? <Pencil_s /> : 'Choisir un logo'}
                        </label>
                    </div>

                </div>
                <p className={stepStyle.inputInfo}>Taille recommandée: 200x200</p>
                <p className={stepStyle.errorMessage}> {errors.logoUrl}</p>

            </div>
            <div className={stepStyle.sectionForm}>
                <p className={stepStyle.inputName}>Image en arrière-plan <span className={stepStyle.redAsterisk}>*</span></p>
                <div className={stepStyle.imgContainer}>
                    <div className={stepStyle.relative}>
                        <Input onChange={handleChange} className={stepStyle.inputFile} type="file" id='image' name='bgUrl' accept="image/png, image/jpeg" />
                        {
                            kap?.bgUrl &&

                            <PicturePreview file={kap?.bgUrl} style={stepStyle.picturePreview} />
                        }

                        <label className={kap?.bgUrl ? stepStyle.editFile : globalStyles.buttonSecondary} htmlFor='image'>
                            {kap?.bgUrl ? <Pencil_s /> : 'Choisir une image'}
                        </label>
                    </div>

                </div>

                <p className={stepStyle.inputInfo}>Taille recommandée: 1920x1080</p>
                <p className={stepStyle.errorMessage}>{errors.bgUrl}</p>
            </div>

            <FacebookView currentKap={{ kap, setKap }} errorsState={{ errors, setErrors }} />


            <div className={stepStyle.btn}>
                <Button onClick={handleContinue}>
                    Continuer
                </Button>
            </div>
        </div >
    );

};

export default StepKap1;

const DisplayFile = ({ file, style }) => {
    const isFile = (file instanceof File)
    return (
        <>
            <img className={style} src={isFile
                ? URL.createObjectURL(file)
                : file}>
            </img>
            {
                isFile &&
                <div className={stepStyle.inputInfo}>
                    <p>{convertToMo(file.size)} Mo</p>
                </div>

            }
        </>
    )
}
const convertToMo = (size) => {
    return (size / (1024 * 1024)).toFixed(2)
}
