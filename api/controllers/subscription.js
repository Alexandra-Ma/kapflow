
require('dotenv').config();
const Account = require('../models/Account')
const Pak = require('../models/Pak')
const Kap = require('../models/Kap')
const stripeService = require('../services/stripe')
const mailService = require('../services/mail')
const accountService = require('../services/account')


exports.subscribe = async (req, res) => {

    let account = null
    let pakName = ""

    try {

        /**
         * 
         * check account + pak validity
         * 
         */

        const id = req.params.id
        const { accountid } = req.headers
        const user = req.user
        const variationId = req.query.variation || null

        if (!accountid) throw ({ code: 400, message: "accountid is required" })

        account = await Account.findOne({ _id: accountid }).populate('pak').populate('users.user')
        if (!account) throw ({ code: 400, message: "account not found" })

        const currentAccountPakId = account.pak._id.toString()
        const currentAccountPakVariationId = account.pak.variation?._id?.toString()

        const isDefaultPayment = accountService.isDefaultPayment(account)
        if (isDefaultPayment) throw ({ code: 400, message: "you must pay your invoice first" })

        if (currentAccountPakId === id && variationId === currentAccountPakVariationId && account.pakStatus !== 'inactive') throw ({ code: 400, message: "already subscribed to this pak" })

        /**
         * handle pak validity
         */
        const pak = await Pak.findOne({ _id: id }).populate('variations')  
        if (!pak) throw ({ code: 400, message: "pak not found" })
        if(!pak.isPublished) throw ({ code: 400, message: "you can not subscribe to an unpublished pak" })
        if(pak.name === "Kapmaster") throw ({ code: 400, message: "you can not subscribe to this pak" })

        pakName = pak.name

        /**
         * handle variation validity
         */
        const variation = pak.variations.find(variation => variation._id.toString() === variationId)
        const pakVariationsIds = pak.variations.map(v => v._id.toString())
        console.log(variationId, pakVariationsIds)
        if (!variation) throw ({ code: 400, message: "variation not found or do not belong to this pak" })

        /**
         * 
         * check kaps limit
         * 
         */
        const currentKapsCount = await Kap.countDocuments({ account: accountid })
        const pakKapsLimit = pak.maxKaps
        const diff = pakKapsLimit - currentKapsCount
        if (diff < 0) throw ({ code: 400, message: `you have too many kaps to subscribe to this pak, please remove ${Math.abs(diff)} kap(s) first`, errCode: "KAPS_LIMIT_EXCEEDED" })

        /**
         * 
         * Payment process
         * 
         */

        // get customer id
        let customerId = account?.stripeCustomerId
        if (!customerId) throw ({ code: 400, message: "create customer first" })

        // create invoice
        const pakInvoiceLine = { quantity: 1, price: variation.price, description: `subscription Pak ${pakName} - ${variation.name}`}
        const pay = await stripeService.charge(customerId, [pakInvoiceLine])
        const receipt = await stripeService.getReceiptFromChargeId(pay.charge)

        await accountService.saveInvoice(account, pak._id, pay, `subscription Pak ${pakName}`, pay.total, "paid", pay.id, receipt?.receipt_url)

        /**
         * 
         * Update account and send new email
         * 
         */

        const activity = accountService.createActivity("sub", {sub: "sub", pak: pak.getAccountPak(variationId)});

        await account.updateOne({
            pak: pak.getAccountPak(variationId),
            pakStatus: 'active',
            subscribedAt: Date.now(),
            monthContactCount: 0,
            updatedAt: Date.now(),
            $push: { activity: activity }
        })

        const templateVars = {
            invoiceUrl: pay.invoice_pdf,
            pakName: pak.name,
            dashboardLink: process.env.FRONT_URL_DEV,
            regulContacts: true
        }
        await mailService.sendMailWithTemplate(user.email, templateVars, "new-sub")

        res.status(200).json({ res: "subscribed" })
    }
    catch (err) {
        if (err?.type === "StripeInvalidRequestError") {

            const unpaidInvoices = stripeService.getAndSaveUnpayedInvoices(account, `subscription Pak ${pakName}`)
            if (unpaidInvoices.errors) res.status(500).json({ message: "error while saving unpaid invoices" })

            const mailVars = {
                reason: `la souscription au pak ${pakName}`,
                dashboardLink: process.env.FRONT_URL_DEV,
            }

            const user = account.users[0].user

            mailService.sendMailWithTemplate(user.email, mailVars, "default-payment")
            return res.status(402).json({ message: "payment failed" })
        }
        const message = err?.message || "error while subscribing"
        const code = err?.code || 500
        const errCode = err?.errCode || null
        if (err?.statusCode === 402) res.status(402).json({ message: message, errCode: errCode })
        else res.status(code).json({ message, errCode })
    }
}

exports.unsubscribe = async (req, res) => {

    let account = null;
    let user = null;

    try {
        /**
         * 
         * check account + pak validity
         * 
         */
        const id = req.params.id
        const { accountid } = req.headers

        if (!accountid) throw ({ code: 400, message: "accountid is required" })

        account = await Account.findOne({ _id: accountid }).populate('users.user')
        if (!account) throw ({ code: 400, message: "account not found" })
        user = account.users[0].user

        await account.updateOne({
            pakStatus: 'paused',
            updatedAt: Date.now()
        })

        // get the subscribedAt date
        const subscribedAt = account.subscribedAt

        // get the date of the next day 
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

        const templateVars = {
            date: formatDate(cancelDate),
            dashboardLink: process.env.FRONT_URL_DEV
        }
        await mailService.sendMailWithTemplate("alexandra@alyfe.co", templateVars, "cancellation")

        res.status(200).json({ res: "unsubscribed" })
    }
    catch (error) {
        if (error?.type === "StripeInvalidRequestError") {

            const unpaidInvoices = stripeService.getAndSaveUnpayedInvoices(account, "subscription")
            if (unpaidInvoices.errors) res.status(500).json({ message: "error while saving unpaid invoices" })

            const mailVars = {
                reason: "la régularisation de contacts suite à votre résiliation",
                dashboardLink: process.env.FRONT_URL_DEV,
            }

            mailService.sendMailWithTemplate(user.email, mailVars, "default-payment")
            return res.status(402).json({ message: "payment failed" })
        }
        const message = error?.message || "error while cancelling"
        const code = error?.code || 500
        if (error?.statusCode === 402) res.status(402).json({ message: message })
        else res.status(code).json({ message })
    }
}