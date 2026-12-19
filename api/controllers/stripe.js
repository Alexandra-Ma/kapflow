
require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Account = require('../models/Account')
const stripeService = require('../services/stripe')


exports.createCustomer = async (req, res) => {

    try {
        const { source, invoicingName, address, postalCode, city, country, phone, vatNumber } = req.body

        const user = req.user

        if (!source || !invoicingName || !address || !postalCode || !city || !country || !phone )
            throw ({ code: 400, message: "sources, invoicingName, address, postalCode, city, country, phone and vatNumber are required" })
        const { accountid } = req.headers

        const account = await Account.findOne({ _id: accountid })
        if (!account) throw ({ code: 400, message: "account not found" })

        const stripePayload = {
            name: invoicingName,
            email: user.email,
            source: source,
            address: {
                line1: address,
                postal_code: postalCode,
                city: city,
                country: country
            }
        }

        // get customer id
        let customerId = account?.stripeCustomerId


        if (!customerId) {
            const existingCustomer = await stripe.customers.search({ query: 'email:\'' + user.email + '\'' });

            if (existingCustomer.data.length > 0) customerId = existingCustomer.data[0].id
            else {
                const newCustomer = await stripeService.createCustomer(stripePayload)
                customerId = newCustomer.id
            }

        }
        else await stripe.customers.update(customerId, stripePayload)

        // update account
        await Account.updateOne({ _id: accountid }, {
            _id: accountid,
            invoicingName: invoicingName,
            address: address,
            postalCode: postalCode,
            city: city,
            country: country,
            updatedAt: Date.now(),
            stripeCustomerId: customerId,
            sourceToken: source,
            phone: phone,
            vatNumber: vatNumber
        })

        res.status(200).json({ res: "customer created" })

    }
    catch (error) {
        const code = error?.raw?.statusCode || error?.code || 500;
        let message = error?.type || error?.message || "error while creating invoice infos"

        if (message === "StripeCardError") message = `${error?.raw?.message}`

        res.status(code).json({ message })
    }

}

exports.updateCustomer = async (req, res) => {
    try {
        const { source, invoicingName, address, postalCode, city, country } = req.body
        const { accountid } = req.headers

        const account = await Account.findOne({ _id: accountid })
        if (!account) throw ({ code: 400, message: "account not found" })

        const customerId = account.stripeCustomerId
        if (!customerId) throw ({ code: 400, message: "customer is missing" })

        const stripePayload = {}
        const accountPayload = { updatedAt: Date.now() }

        if (source) stripePayload.source = source

        if (invoicingName) {
            stripePayload.name = invoicingName;
            accountPayload.invoicingName = invoicingName
        }

        if (address || postalCode || city || country) {
            const payloadAddress = {
                line1: address || account.address,
                postal_code: postalCode || account.postalCode,
                city: city || account.city,
                country: country || account.country
            }
            stripePayload.address = payloadAddress

            accountPayload.address = address || account.address
            accountPayload.postalCode = postalCode || account.postalCode
            accountPayload.city = city || account.city
            accountPayload.country = country || account.country
        }


        await stripe.customers.update(customerId, stripePayload)

        // update account
        await Account.updateOne({ _id: accountid }, { _id: accountid, ...accountPayload })

        res.status(200).json({ res: "card updated" })
    }
    catch (error) {
        const code = error?.raw?.statusCode || error?.code || 500;
        let message = error?.type || error?.message || "error while creating invoice infos"

        if (message === "StripeCardError") message = `${error?.raw?.message}`

        res.status(code).json({ message })
    }
}

exports.getAccountSourceInfos = async (req, res) => {

    try {
        const { accountid } = req.headers
        const account = await Account.findOne({ _id: accountid })
        if (!account) throw ({ code: 400, message: "account not found" })
        if (!account.sourceToken) throw ({ code: 400, message: "source not found" })

        const source = await stripe.sources.retrieve(account.sourceToken);
        const card = source.card
        const owner = source.owner.name
        card.owner = owner
        res.status(200).json({ card })
    }
    catch (error) {
        const code = error?.code || 500
        const message = error?.message || "error while getting source infos"
        res.status(code).json({ message: message })
    }
}

exports.forcePayments = async (req, res) => {
    try {

        const date = req.query.date || null
        await stripeService.chargeAllAccounts(date)

        res.status(200).json({ res: "payments succeded" })
    }
    catch (error) {
        res.status(500).json({ error })
    }
}

exports.payInvoice = async (req, res) => {

    try {
        const { accountid } = req.headers
        const { invoiceId } = req.body

        const account = await Account.findOne({ _id: accountid })
        if (!account) throw ({ code: 400, message: "account not found" })

        const invoice = await stripeService.payInvoice(invoiceId)

        if (!invoice) throw ({ code: 400, message: "invoice not found" })
        if (invoice.status !== "paid") throw ({ code: 400, message: "payment failure" })

        const receipt = await stripeService.getReceiptFromChargeId(invoice.charge)

        // update the current invoice in account.invoice 
        const accountInvoices = account?.invoices || []
        const index = accountInvoices.findIndex(invoice => invoice.invoiceId === invoiceId)
        if (index === -1) throw ({ code: 400, message: "invoice not found in account" })
        accountInvoices[index].status = "paid"
        accountInvoices[index].invoiceUrl = invoice.invoice_pdf
        if (receipt) accountInvoices[index].receiptUrl = receipt.receipt_url

        // update account : reactive pak and reset monthContactCount for renewal case
        const accountUpdatePayload = { invoices: accountInvoices, updatedAt: Date.now() }
        const invoiceType = accountInvoices[index].type
        if (invoiceType.includes("subscription") || invoiceType.includes("renewal")) accountUpdatePayload.monthContactCount = 0
        if (invoiceType.includes("cancellation")) accountUpdatePayload.pakStatus = "inactive"
        await account.updateOne(accountUpdatePayload)

        res.status(200).json({ res: "payment succeded" })
    }
    catch (error) {
        if (error?.type === "StripeInvalidRequestError") return res.status(400).json({ message: error?.raw?.message || "payment failure" })
        else res.status(500).json({ message: "message" })
    }
}

exports.deleteAccountSource = async (req, res) => {
    let account = null;
    try {
        const { accountid } = req.headers
        account = await Account.findOne({ _id: accountid }).populate('pak')
        if (!account) throw ({ code: 400, message: "account not found" })
        if (!account.sourceToken) throw ({ code: 400, message: "no source to remove" })

        if (account.pak.name !== "Free" && account.pakStatus === "active") throw ({ code: 400, message: "you can't remove source from not free account, update it instead" })

        await stripe.customers.deleteSource(account.stripeCustomerId, account.sourceToken);

        await Account.updateOne({ _id: accountid }, { _id: accountid, sourceToken: null, updatedAt: Date.now() })

        return res.status(200).json({ res: "card deleted" })
    }
    catch (error) {
        let message = "error while getting source infos"
        let code = 500
        if (error?.type === "StripeInvalidRequestError") {
            if (error?.raw?.code === "resource_missing") {
                await Account.updateOne({ _id: account.id }, { _id: account.id, sourceToken: null, updatedAt: Date.now() })
                return res.status(200).json({ res: "card deleted" })
            }
            message = error?.raw?.message || "error while deleting source"
            code = 400
            return res.status(code).json({ message })
        }
        return res.status(500).json({ message: message })
    }
}

exports.createTax = async (req, res) => {
    try {
        const tax = await stripeService.initTaxRate20();
        res.status(200).json({ tax })
    }
    catch(error) {
        res.status(500).json({ error })
    }
}







