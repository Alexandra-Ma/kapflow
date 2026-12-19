const Account = require('../models/Account')
const pakLimits = require('../services/pakLimits')
const accountService = require('../services/account')

module.exports = ( ressourceName ) =>  async (req, res, next) => {

    const user = req.user || null

    if(process.env.DESACTIVE_AUTH_MIDDLEWARE === "true") return next()

    try {

        const accountid = ressourceName === "kap" ? req.headers.accountid : ressourceName === "contact" ? req.body.account : (req.headers.accountid||null)

        // get account from headers
        const account = await Account.findOne({_id: accountid}).populate('pak').populate({
            path: 'users.user',
            select: '-password'
        })

        if(!account) throw({code:400, message: "account not found"})

        if(!account.isActive) throw({code:403, message: "account is not active"})

        // check if invoices are not paid
        const isDefaultPayment = accountService.isDefaultPayment(account)
        
        if(account.pakStatus === "inactive") throw({code:403, message: `pak is ${account.pakStatus}`})
        if(isDefaultPayment) throw({code:403, message: "Unable to create the contact, invoices are awaiting payment."})

        if(account.pak.name !== "Kapmaster") {
            if(ressourceName === "contact") await pakLimits.isMaxContactsLimitReached(account)
            if(ressourceName === "kap")     await pakLimits.isMaxKapsLimitReached(account)
        }

        req.account = account

        next()
    }
    catch ( error ) {

        const code =  error?.code || 500
        const message = error?.message || "error while authenticating (middleware)"
        res.status(code).json({message: message})
    }    

}




