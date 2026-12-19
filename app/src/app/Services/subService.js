import callerService from "./CallerService";

export const subscribe = (pakid, variationid) => {
    const { Caller } = callerService()
    return Caller.post(`subscription/subscribe/${pakid}?variation=${variationid}`)
}

export const unsubscribe = () => {
    const { Caller } = callerService()
    return Caller.post('subscription/unsubscribe')
}

export const getNextSubAnniversary = (account, formatString = false) => {
    const subscribedAt = new Date(account?.subscribedAt)

    const today = new Date()
    const subdate = new Date(subscribedAt)
    const todayDay = today.getDate()
    const currentMonth = today.getMonth()
    const nextMonth = currentMonth === 11 ? 0 : currentMonth + 1

    const canDay = subdate.getDate()
    const canMonth = todayDay > canDay ? nextMonth : currentMonth
    const canYear = todayDay > canDay && nextMonth === 0 ? today.getFullYear() + 1 : today.getFullYear()

    const cancelDate = new Date(canYear, canMonth, canDay)

    function formatDate(date) {
        const day = date.getDate().toString().padStart(2, '0');
        const month = (date.getMonth() + 1).toString().padStart(2, '0'); // Ajout de 1 car les mois sont 0-indexés
        const year = date.getFullYear();

        return `${day}/${month}/${year}`;
    }

    return formatString ? formatDate(cancelDate) : cancelDate
}