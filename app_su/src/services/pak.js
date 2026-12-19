import callerService from "./caller";

export const getPaks = () => {
    const { Caller } = callerService()
    return Caller.get('dashboard/pak/')
}

export const updatePak = (id, pak) => {
    const { Caller } = callerService()
    return Caller.put(`dashboard/pak/${id}`, pak)
}