import callerService from "./CallerService";

export const initFacebookSdk = () => {
    return new Promise((resolve, reject) => {
        window.FB.init(
            {
                appId: process.env.NEXT_PUBLIC_FACEBOOK_APP_ID,
                xfbml: true,
                version: 'v19.0',
                cookie: false
            })
        resolve()
    })

}

export const fbLogin = (permissions) => {
    return new Promise((resolve, reject) => {
        window.FB.login((response) => {
            resolve(response)
        }, { scope: permissions })
    })
}


export const getLongToken = (token) => {
    const { Caller } = callerService()
    return Caller.get(`facebook/lltoken`, { headers: { 'access-token': token } })
}


export const getFbUser = (token, userID) => {
    return fetch(`https://graph.facebook.com/v19.0/${userID}?access_token=${token}`, { method: 'GET' }).then((response) => {
        return response.json().then((data) => {
            return data
        })
    }).catch((err) => {
        console.log(err);
    })
}



export const getFbAccounts = (token, userID) => {

    return fetch(`https://graph.facebook.com/v19.0/${userID}/accounts?access_token=${token}`, { method: 'GET' }).then((response) => {
        return response.json().then((data) => {
            return data
        })
    })
}

export const getPage = (id, token) => {

    return fetch(`https://graph.facebook.com/v19.0/${id}/?access_token=${token}`, { method: 'GET' }).then((response) => {
        return response.json().then((data) => {
            return data
        })
    })
}


export const getPicturePage = (page) => {

    return fetch(`https://graph.facebook.com/v19.0/${page.id}/picture?access_token=${page.access_token}&redirect=false`, { method: 'GET' }).then((response) => {
        return response.json().then((data) => {
            return data
        })
    })
}


export const revokePermissions = (token, userID) => {

    return fetch(`https://graph.facebook.com/v19.0/${userID}/permissions?access_token=${token}`, { method: 'DELETE' }).then((response) => {
        return response.json().then((data) => {
            return data
        })
    })

}

export const getLeadgenForms = (page) => {

    return fetch(`https://graph.facebook.com/v19.0/${page.id}/leadgen_forms?access_token=${page.access_token}`, { method: 'GET' }).then((response) => {
        return response.json().then((data) => {
            return data
        })
    })

}

export const getLeadgenFormFields = (page, formId) => {
    return fetch(`https://graph.facebook.com/v19.0/${formId}?fields=questions&access_token=${page.access_token}`, { method: 'GET' }).then((response) => {
        return response.json().then((data) => {
            return data
        })
    })

}

export const subscribeLeadgen = (page) => {
    return fetch(`https://graph.facebook.com/v19.0/${page.id}/subscribed_apps?subscribed_fields=leadgen&access_token=${page.access_token}`, { method: 'POST' }).then((response) => {
        return response.json().then((data) => {
            return data
        })
    })
}

