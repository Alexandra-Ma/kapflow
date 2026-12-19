import callerService from "./CallerService";


export const getAccount = (accountId) => {
    const { Caller } = callerService()
    return Caller.get(`account/${accountId}`)
};


export const accountNormalizer = (account) => {
    return {
        name: account?.name || "",
        pak: account?.pak || {}
    }
}

export const updateAccount = async (id, account) => {
    const { Caller } = callerService()
    return Caller.put(`account/${id}`, account)
}
