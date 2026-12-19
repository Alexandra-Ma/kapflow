
import { useContext, useEffect, useState } from 'react';
import { fbLogin, getFbAccounts, getFbUser, getPicturePage, initFacebookSdk, revokePermissions, subscribeLeadgen } from '../Services/facebook';
import { useFacebookContext } from '../Context/FacebookContext';
import { localStorageGetItem, localStorageRemovetItem, localStorageSetItem } from '../Services/localStorage';
import { getLongToken } from '../Services/facebook';
import { updateAccount } from '../Services/accountService';
import { AuthContext } from '../Context/AuthContext';

const useFacebook = () => {
    const [isLoading, setIsLoading] = useState(true)
    const { fbUser, updateFbUser, pagesList, updatePageList } = useFacebookContext()
    const { accountId } = useContext(AuthContext)
    const [token, setToken] = useState(localStorageGetItem(`fb_${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}`))
    const [fbID, setFbID] = useState(localStorageGetItem(`fbID_${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}`))

    useEffect(() => {
        if (fbUser) {
            setIsLoading(false)
            return
        }

        if (!token || !fbID) {
            setIsLoading(false);
            return;
        }
        getFbUser(token, fbID)
            .then((response) => {
                if (response?.error) {
                    updateFbUser(null);
                    return;
                }
                updateFbUser(response);
            })
            .catch(() => {
                console.error("Erreur lors de la récupération de l'utilisateur Facebook");
            })
            .finally(() => {
                setIsLoading(false);
            });
    }, [])

    const connectFbAccount = () => {
        return new Promise((resolve, reject) => {
            setIsLoading(true);
            initFacebookSdk().then((res) => {
                fbLogin('public_profile,pages_show_list,pages_manage_metadata,pages_manage_ads,leads_retrieval').then((response) => {
                    if (response?.status === 'unknown') {
                        setIsLoading(false);
                        reject(new Error('Statut inconnu'));
                        return;
                    }
                    const responseUserID = response.authResponse?.userID;
                    localStorageSetItem(`fbID_${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}`, responseUserID);
                    setFbID(responseUserID);
                    getLongToken(response.authResponse?.accessToken).then((response) => {
                        localStorageSetItem(`fb_${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}`, response.data.access_token);
                        const responseToken = response.data.access_token;
                        setToken(responseToken);
                        getFbUser(responseToken, responseUserID)
                            .then((response) => {
                                updateFbUser(response);
                                setIsLoading(false);
                                updateAccount(accountId, { facebookToken: responseToken })
                                resolve({ token: responseToken, fbID: responseUserID });
                            })
                            .catch((error) => {
                                console.error("Erreur lors de la récupération de l'utilisateur Facebook :", error);
                                setIsLoading(false);
                                reject(error);
                            });
                    }).catch((error) => {
                        console.error("Erreur lors de la récupération du jeton long :", error);
                        setIsLoading(false);
                        reject(error);
                    });
                }).catch((error) => {
                    console.error("Erreur lors de la connexion Facebook :", error);
                    setIsLoading(false);
                    reject(error);
                });
            }).catch((error) => {
                console.error("Erreur lors de l'initialisation de Facebook SDK :", error);
                setIsLoading(false);
                reject(error);
            });
        });
    };

    const disconnectFbAccount = () => {
        setIsLoading(true)
        initFacebookSdk().then(() => {
            revokePermissions(token, fbID).then((response) => {
                if (response.success) {
                    localStorageRemovetItem(`fb_${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}`)
                    localStorageRemovetItem(`fbID_${process.env.NEXT_PUBLIC_FACEBOOK_APP_ID}`)
                    setToken(null)
                    setFbID(null)
                    setIsLoading(false)
                    updatePageList(null)
                    updateFbUser(null);
                }
            }).catch(() => {
                setIsLoading(false)
            })
        }
        )

    }

    const getPages = (tokenParam, idParam) => {

        const tokenRequest = tokenParam || token
        const idRequest = idParam || fbID
        setIsLoading(true)
        getFbAccounts(tokenRequest, idRequest).then((response) => {

            if (!response.data.length) {
                updatePageList([]);
                setIsLoading(false)
            }
            const pages = response.data.map((page) => {
                subscribeLeadgen(page).then((res) => {
                })
                return getPicturePage(page).then((response) => {
                    return {
                        ...page,
                        pictureUrl: response.data.url
                    };
                });
            });

            Promise.all(pages).then((updatedPages) => {
                updatePageList(updatedPages);
                setIsLoading(false)
            });
        }).catch((err) => {
            setIsLoading(false)
        })

            ;
    };

    const getCurrentPage = (pageId) => {
        return pagesList.find((page) => page.id === pageId);
    }

    return { isLoading, connectFbAccount, disconnectFbAccount, getPages, getCurrentPage }

};


export default useFacebook;