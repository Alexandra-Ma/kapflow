import Config from "@/app-config"

const usePrice = () => {

    const addTax = ( priceInCents ) => {
        return priceInCents * ( Config.stripe.tax_percent + 100) / 100
    }

    const formatPrice = (priceInCents, addTaxFlag=true) => {
        if(addTaxFlag) priceInCents = addTax(priceInCents)
        return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(priceInCents/100)
    }

    return { formatPrice }
}
export default usePrice;