import callerService from "./caller";


export const loginService = (credentials) => {
    const { Caller } = callerService()
    return Caller.post('dashboard/auth/login', credentials)
};

export const signup = (accountData) => {


    const { Caller } = callerService()
    return Caller.post('auth/signup', accountData)

}

export const checkToken = () => {
    const { Caller } = callerService()
    return Caller.get('auth/checktoken')
}

export const sendResetPassword = (email) => {
    const { Caller } = callerService()
    return Caller.post('auth/send-reset-password', { email: email })
}

export const resetPassword = (password, token) => {
    const { Caller } = callerService()
    return Caller.post('auth/reset-password', { password: password, token: token })
}
