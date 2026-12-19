import callerService from "./CallerService";


export const getPak = (pakId) => {
    const { Caller } = callerService()
    return Caller.get(`pak/${pakId}`)
};

export const getPaks = async () => {
    const { Caller } = callerService()
    return Caller.get('pak?isPublished=true')
}

export const updatePak = async (id, pak) => {
    const { Caller } = callerService()
    return Caller.put(`pak/${id}`, pak)
}

export const createPak = async (pak) => {
    const { Caller } = callerService()
    return Caller.post('pak', pak)
}

export const deletePak = async (pakId) => {
    const { Caller } = callerService()
    return Caller.del(`pak/${pakId}`)
}
