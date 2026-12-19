import callerService from "./CallerService";


export const createKap = (kap) => {
    const { Caller } = callerService()
    return Caller.postFormData(`kap/`, kap)
};

export const getKaps = () => {
    const { Caller } = callerService()
    return Caller.get(`kap/`)
};

export const updateKap = (kapId, kap) => {
    const { Caller } = callerService()
    return Caller.putFormData(`kap/${kapId}`, kap)
};

export const deleteKap = (kapId) => {
    const { Caller } = callerService()
    return Caller.fetchDelete(`kap/${kapId}`)
}

export const incrementViews = (kapId) => {
    const { Caller } = callerService()
    return Caller.put(`kap/views/${kapId}`)
}