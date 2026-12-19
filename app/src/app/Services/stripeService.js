import callerService from "./CallerService";

export const createCustomer = (customerInfos) => {
    //{ source, invoiceName, address, postalCode, city, country, phone, vatNumber }
    const { Caller } = callerService()
    return Caller.post('stripe/create-customer', customerInfos)
};

export const updateCutomer = (customerInfos) => {
    // { source, invoiceName, address, postalCode, city, country }
    const { Caller } = callerService()
    return Caller.put('stripe/update-invoice-info', customerInfos)
};

export const getSourceInfos = () => {
    const { Caller } = callerService()
    return Caller.get('stripe/source')
};

export const payInvoice = (invoiceId) => {
    const { Caller } = callerService()
    return Caller.post('stripe/pay-invoice', { invoiceId })
}

export const deleteSource = () => {
    const { Caller } = callerService()
    return Caller.fetchDelete('stripe/source')
}