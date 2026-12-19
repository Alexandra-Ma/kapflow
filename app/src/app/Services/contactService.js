import callerService from "./CallerService";

export const getAccountContacts = (accountId) => {
    const { Caller } = callerService()
    return Caller.get(`contact?account=${accountId}`)
}

export const getContatsKap = (kapId) => {
    const { Caller } = callerService()
    return Caller.get(`contact?kap=${kapId}`)
};

export const getContact = id => {
    const { Caller } = callerService()
    return Caller.get(`contact/${id}`)
}


export const createContactKap = (kapContact) => {
    const { Caller } = callerService()
    return Caller.post('contact/kap-contact', kapContact)
}

export const incrementResourceViews = (contactId) => {
    const { Caller } = callerService()
    return Caller.put(`contact/${contactId}/increment-resource-views`)
}