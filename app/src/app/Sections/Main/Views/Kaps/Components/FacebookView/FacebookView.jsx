
import { useFacebookContext } from '@/app/Context/FacebookContext';
import useFacebook from '@/app/Hook/useFacebook';
import FacebookPages from './FacebookPages';
import Loader from '@/app/Components/Loader/Loader';
import FacebookLeadgenForms from './FacebookLeadgenForms';
import { useEffect, useState } from 'react';
import { useNewKapContext } from '@/app/Context/NewKapContext';
import globalStyles from '@/app/styles/globals.module.css'
import stepStyle from '@/app/Sections/Main/Views/Kaps/Components/Steps/steps.module.css';
import CrossMark from '@/app/Components/Icons/CrossMark';
import CrossMark_s from '@/app/Components/Icons/CrossMark_s';

const FacebookView = ({ currentKap, errorsState }) => {
    const { isLoading, connectFbAccount, getPages } = useFacebook()
    const [activeView, setActiveView] = useState("pages")
    const { newKap } = useNewKapContext()
    const { kap, setKap } = currentKap
    const { errors, setErrors } = errorsState


    useEffect(() => {

        if (kap?.connectors?.facebook?.mapping) {
            navigate('forms')
        }
    }, [kap]);

    useEffect(() => {
        if (!kap?.connectors?.facebook?.mapping)
            navigate('pages')

    }, [newKap]);

    const navigate = (view) => {
        setActiveView(view)
    }

    const cancel = () => {
        setKap({ ...kap, connectors: { ...kap?.connectors, facebook: null } })
        setErrors((errors) => ({ ...errors, facebookPage: null }))
        setErrors((errors) => ({ ...errors, facebookForm: null }))
        navigate('pages')

    }
    if (isLoading)
        return (
            <Loader options={{ noFullPage: true }} />
        )
    return (
        <div className={stepStyle.facebook}>
            <div className={stepStyle.sectionForm}>
                <div className={stepStyle.facebookTitle}>
                    <p className={stepStyle.inputName}>Facebook (facultatif)</p>
                    {kap?.connectors?.facebook && (
                        <CrossMark_s onClick={cancel} />
                    )}
                    <p className={stepStyle.errorMessage}> {errors.facebookPage}</p>
                    <p className={stepStyle.errorMessage}> {errors.facebookForm}</p>
                </div>

                {activeView === 'pages' && <FacebookPages currentKap={currentKap} navigate={navigate} errorsState={errorsState} />}
                {activeView === 'forms' && <FacebookLeadgenForms currentKap={currentKap} navigate={navigate} errorsState={errorsState} />}
            </div>
        </div>

    );
};

export default FacebookView;