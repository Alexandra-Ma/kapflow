import callerService from "./caller";

export const getPakFeatures = () => {
    const { Caller } = callerService()
    return Caller.get('dashboard/pakfeature/')
}