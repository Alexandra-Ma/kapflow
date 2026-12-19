
import { useFacebookContext } from '@/app/Context/FacebookContext';
import Button from '@/app/Components/Button/Button';
import { getLeadgenForms } from '@/app/Services/facebook';
import useFacebook from '@/app/Hook/useFacebook';
import Loader from '@/app/Components/Loader/Loader';
import { useEffect } from 'react';
import { useNewKapContext } from '@/app/Context/NewKapContext';
import styles from '../../styles.module.css'
import globalStyles from '@/app/styles/globals.module.css'
import stepStyle from '@/app/Sections/Main/Views/Kaps/Components/Steps/steps.module.css';


const FacebookPages = ({ navigate, currentKap, errorsState }) => {

    const { pagesList, updatePageList, updateLeadgenForms, fbUser } = useFacebookContext()
    const { isLoading, connectFbAccount, getPages } = useFacebook()
    const { newKap } = useNewKapContext()
    const { kap, setKap } = currentKap
    const { errors, setErrors } = errorsState

    useEffect(() => {
        if (!kap?.connectors?.facebook)
            updatePageList(null)
    }, [newKap])

    const getForms = (page) => {
        setKap({ ...kap, connectors: { facebook: { facebookPageId: page.id } } })
        getLeadgenForms(page).then((response) => {
            navigate("forms")
            updateLeadgenForms(response.data)
        })
    }

    const connectAccount = () => {
        connectFbAccount().then((res) => getPages(res.token, res.fbID))
    }

    const selectPage = (page) => {
        getForms(page)
        setErrors({ ...errors, facebookPage: null })
    }

    const linkForm = () => {
        setKap({ ...kap, connectors: { facebook: {} } })
        getPages()
    }

    if (isLoading)
        return (
            <Loader options={{ noFullPage: true }} />
        )

    if (!fbUser)
        return (
            <div className={stepStyle.noFacebookContainer}>
                <p>Vous devez avoir un compte Facebook connecté à kapflow</p>
                <div className={globalStyles.flex}>
                    <Button className={globalStyles.btnInfo} onClick={() => connectAccount()}>
                        Se connecter à Facebook
                    </Button>
                </div>
            </div>
        )

    if (!kap?.connectors?.facebook)
        return (
            <div className={globalStyles.flex}>
                <Button className={globalStyles.buttonSecondary} onClick={() => linkForm()}>Lier un Formulaire</Button>
            </div>

        )

    return (
        <>
            {
                pagesList &&
                pagesList.map((page) => (
                    <div className={styles.pageContainer} key={page.id}>
                        <div className={styles.pageNameContainer}>
                            <img src={page.pictureUrl} />
                            <p>{page.name}</p>
                        </div>

                        <Button onClick={() => selectPage(page)}>Sélectionner</Button>
                    </div>
                ))


            }
            {
                (pagesList && !pagesList.length) &&
                <div className={stepStyle.noFacebookContainer}>


                    <p>
                        Vous n'avez aucune page liée
                    </p>
                    <div className={globalStyles.flex}>
                        <Button className={globalStyles.btnInfo} onClick={connectAccount}>Lier une page</Button>
                    </div>
                </div>

            }


        </>
    );
};

export default FacebookPages;