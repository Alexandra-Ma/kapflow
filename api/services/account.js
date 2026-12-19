// check matching between accountid and user
exports.verifyAccountAuthorization = () => {
    
    return async (req, res, next) => {
        try {
            const user = req.user || null
            const accountId = req.headers.accountid || ""
            const isKapmaster = user.roles.includes('kapmaster')

            if(isKapmaster) return next()


            // get account from headers
            const account = await Account.findOne({_id: accountId})
            if(!account) throw({code:400, message: "account not found"})

            // check role un account.users
            const accountUsers = account.users
            .map(userAccount => {
                return {
                    user: userAccount.user._id.toString(),
                    roles: userAccount.roles
                }
            })
            .filter(userAccount => userAccount.user === user.id)

            if(accountUsers.length == 0)  throw({code:403, message: "this user is not allowed"})
            

            next()
        }
        catch ( error ) {
            const code = error?.code || 500
            const message = error?.message || "error while authenticating (middleware)"
            res.status(code).json({message: message})
        }
    }
}

exports.saveInvoice = async ( account, pakid, stripePayment, paymentDescription, amount, status, invoiceId, receiptUrl=null ) => {

    try {

        // add invoice to account
        const newInvoiceItem = {
            createdAt: Date.now(), 
            invoiceUrl: stripePayment.invoice_pdf, 
            pakid, 
            type: paymentDescription,
            amount: amount,
            status: status,
            invoiceId: invoiceId
        }
        if(receiptUrl) newInvoiceItem.receiptUrl = receiptUrl
        const accountInvoices = account?.invoices || []
        accountInvoices.push(newInvoiceItem)

        await account.updateOne({
            invoices: accountInvoices, 
            updatedAt: Date.now()
        })

        return newInvoiceItem

    }
    catch(error) {
        throw error
    }
}

exports.isDefaultPayment = ( account ) => {
    const invoices = account?.invoices || []
    return invoices.filter(invoice => invoice?.status !== 'paid').length > 0
}

exports.createActivity = (type, data) => {

    try {
        const types = ["account", "card", "sub", "payment", "user"]

        let error = false

        if(!types.includes(type)) error = true
    
        let content = ""
        const dataValue = data[type] || null
    
        const allowedDataValues = {
            account: ["created"],
            card: ["updated", "deleted", "added"],
            sub: ["renewal", "sub", "unsub", "paused"],
            payment: ["regul", "fail"]
        }
    
        const isAllowed = (allowedDataValues[type].includes(dataValue) || allowedDataValues[type].length === 0)
        if(!isAllowed) error = true

        switch(type) {
            case "account":
                content = "Account created"
                break
    
            case "card":
                content = dataValue === "updated" ? "Carte mise à jour" : dataValue === "deleted" ? "Carte supprimée" : "Carte ajoutée"
                break
    
            case "sub":
                const pak = data?.pak
                if(!pak) error = true
                const subName = `${pak?.name || "Pak"} - Variation : ${pak?.variation?.name || ""}`
                content = 
                    dataValue === "renewal" ? `Renouvellement de l'abonnement ${subName}` : 
                    dataValue === "sub" ? `Abonnement au Pak: ${subName}` : 
                    dataValue === "paused" ? `${subName} mis en pause` : 
                    `Désabonnement de ${subName}`
                break
    
            case "payment":
                if(!isAllowed) error = true
                const amount = data?.amount || null
                const object = data?.object || null
                content = dataValue === "regul" ? "Une facture a été régularisée" : `Echec de paiement ${amount ? `de ${amount}€` : ""} ${object ? `pour ${object}` : ""} ` 
                break
        
        }
    
        if(error === false) {
            const newActivity = {
                type: type,
                content: content,
                createdAt: Date.now()
            }
            return newActivity
        }
        else return false

    }
    catch(error) {
        return false
    }
}