
import { useFacebookContext } from '@/app/Context/FacebookContext';
import Button from '@/app/Components/Button/Button';
import { useEffect, useState } from 'react';
import { getFbAccounts, getLeadgenFormFields, getLeadgenForms, getPage } from '@/app/Services/facebook';
import useFacebook from '@/app/Hook/useFacebook';
import stepStyle from '@/app/Sections/Main/Views/Kaps/Components/Steps/steps.module.css';
import { localStorageGetItem } from '@/app/Services/localStorage';
import globalStyles from '@/app/styles/globals.module.css'

const FacebookLeadgenForms = ({ currentKap, navigate, errorsState }) => {
    const { kap, setKap } = currentKap
    const { leadgenForms } = useFacebookContext()
    const { getCurrentPage } = useFacebook()
    const [formSelected, setFormSelected] = useState(kap?.connectors?.facebook?.form_id)
    const [questions, setQuestions] = useState(null)
    const [mapping, setMapping] = useState(kap?.connectors?.facebook?.mapping)
    const { errors, setErrors } = errorsState

    useEffect(() => {
        if (mapping) {
            const token = localStorageGetItem(`fb_${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}`)
            const id = localStorageGetItem(`fbID_${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}`)
            getFbAccounts(token, id).then((res) => {
                const page = res.data.find((elementPage) => {
                    return elementPage.id === kap?.connectors?.facebook?.facebookPageId
                })

                getLeadgenForms(page).then((res) => {
                    const form = res.data.find((elementForm) => {
                        return elementForm.id === kap?.connectors?.facebook?.form_id
                    })
                    setFormSelected(form)
                    return form
                }).then((res) => {
                    getLeadgenFormFields(page, res.id).then((response) => {
                        setQuestions(response.questions)
                    })
                })

            })
        }
    }, []);

    const selectForm = (leadgenForm) => {
        setFormSelected(leadgenForm)
        setErrors({ ...errors, facebookForm: null })
        setKap({ ...kap, connectors: { facebook: { ...kap.connectors.facebook, form_id: leadgenForm.id } } });
        const page = getCurrentPage(kap.connectors.facebook.facebookPageId)
        getLeadgenFormFields(page, leadgenForm.id).then((response) => {
            setQuestions(response.questions)
        })
    }

    const handleSelect = (e) => {

        const fbkey = e.target.value
        const name = e.target.name
        let newMapping = { ...mapping }

        for (const mappingKey in mapping) {
            if (mapping[mappingKey] === fbkey)
                newMapping[mappingKey] = ""
        }
        if (name === 'phone') {
            setErrors({ ...errors, facebookPhone: null })
        }
        if (name === 'firstname') {
            setErrors({ ...errors, facebookFirstname: null })
        }
        newMapping = { ...newMapping, [name]: fbkey }
        setMapping(newMapping)

        setKap({ ...kap, connectors: { facebook: { ...kap.connectors.facebook, mapping: newMapping } } });



    }
    if (formSelected)
        return (
            <>
                <div className={stepStyle.formSelectedContainer}>
                    <div className={stepStyle.formTitleSelectedContainer}>
                        <p>Vous avez choisi :</p>
                        <p>{formSelected.name}</p>
                    </div>
                    <div className={stepStyle.formChampsContainer}>
                        <p>Faire correspondre les champs :</p>

                        <div className={stepStyle.relative}>
                            <p className={stepStyle.labelChamp}>Prénom*</p>
                            <select
                                onChange={(e) => handleSelect(e)}
                                name='firstname'
                                value={mapping?.firstname}
                                className={stepStyle.facebookSelect}
                            >
                                <option value="">Choisir un champ Facebook</option>
                                {questions &&
                                    questions.map((question) => (
                                        <option key={question.key} value={question.key}>{question.label}</option>

                                    ))}
                            </select>
                            <p className={stepStyle.errorMessage}> {errors.facebookFirstname}</p>
                        </div>

                        <div className={stepStyle.relative}>
                            <p className={stepStyle.labelChamp}>Nom</p>
                            <select
                                onChange={(e) => handleSelect(e)}
                                name='lastname'
                                value={mapping?.lastname}
                                className={stepStyle.facebookSelect}
                            >
                                <option value="">Choisir un champ Facebook</option>
                                {questions &&
                                    questions.map((question) => (
                                        <option key={question.key} value={question.key}>{question.label}</option>

                                    ))}
                            </select>
                        </div>

                        <div className={stepStyle.relative}>
                            <p className={stepStyle.labelChamp}>Email</p>
                            <select
                                onChange={(e) => handleSelect(e)}
                                name='email'
                                value={mapping?.email}
                                className={stepStyle.facebookSelect}
                            >
                                <option value="">Choisir un champ Facebook</option>
                                {questions &&
                                    questions.map((question) => (
                                        <option key={question.key} value={question.key}>{question.label}</option>

                                    ))}
                            </select>
                        </div>

                        <div className={stepStyle.relative}>
                            <p className={stepStyle.labelChamp}>Télephone*</p>
                            <select
                                onChange={(e) => handleSelect(e)}
                                name='phone'
                                value={mapping?.phone}
                                className={stepStyle.facebookSelect}
                            >
                                <option value="">Choisir un champ Facebook</option>
                                {questions &&
                                    questions.map((question) => (
                                        <option key={question.key} value={question.key}>{question.label}</option>

                                    ))}
                            </select>
                            <p className={stepStyle.errorMessage}> {errors.facebookPhone}</p>
                        </div>

                    </div>
                </div>
            </>
        )

    return (
        leadgenForms.length ? (
            <>
                {
                    leadgenForms.map((leadgenForm) => (
                        <div className={stepStyle.formContainer} key={leadgenForm.id}>
                            <p>{leadgenForm.name}</p>
                            <Button onClick={() => selectForm(leadgenForm)}>Choisir</Button>
                        </div>
                    ))
                }
            </>
        )
            :
            <div className={stepStyle.noFacebookContainer}>
                <p>
                    Aucun formulaire disponible pour cette page
                </p>
                <div className={globalStyles.flex}>
                    <Button onClick={() => navigate('pages')}>Choisir une autre page</Button>
                </div>
            </div>
    );
};

export default FacebookLeadgenForms;