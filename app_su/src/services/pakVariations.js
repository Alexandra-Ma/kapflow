import callerService from "./caller";

export const getPakVariations = () => {
    const { Caller } = callerService()
    return Caller.get('dashboard/pakvariation/')
}