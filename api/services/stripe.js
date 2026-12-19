
require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)
const Account = require('../models/Account')
const Pak = require('../models/Pak')
const User = require('../models/User')
const mailService = require('./mail')
const accountService = require('./account')
const config = require('../kapflow.config')
const fs = require('fs')
const path = require('path')    

exports.createCustomer = async (stripePayload) => {

    try {

        if (!stripePayload.name || !stripePayload.email || !stripePayload.address.line1 || !stripePayload.address.city || !stripePayload.address.postal_code || !stripePayload.address.country || !stripePayload.source)
            throw ({ code: 400, message: "name, email, address1, city, zip, country and source are required" })

        const newCustomer = await stripe.customers.create(stripePayload);

        return newCustomer
    }
    catch (error) {
        throw error
    }

}

exports.updateCustomer = async (customerId, customerIfos) => {

}

exports.createCustomerFromAccountInfo = async (account, user) => {

    try {
        if (!account || !user) throw ({ code: 400, message: "account and user are required" })
        const name = account.invoicingName
        const email = user.email
        const address1 = account.address
        const address2 = null
        const city = account.city
        const zip = account.postalCode
        const country = account.country

        if (!name || !email || !address1 || !city || !zip || !country) throw ({ code: 400, message: "invoicingName, email, address1, city, zip and country are required" })

        return await this.createCustomer(account.invoicingName, user.email, account.address, null, account.city, account.postalCode, account.country)
    }
    catch (error) {
        throw error
    }

}

exports.charge = async (customerId, invoiceItems, description) => {

    try {

        const invoicePayload = {
            collection_method: 'charge_automatically',
            customer: customerId
        }
        if (description) invoicePayload.description = description

        // create invoice
        const invoice = await stripe.invoices.create(invoicePayload);

        // pak invoice item -> https://stripe.com/docs/api/invoices/pay
        for (const line of invoiceItems) {
            await this.addInvoiceItem(customerId, invoice.id, line.quantity, line.price, line.description);
        }
        const pay = await stripe.invoices.pay(invoice.id)

        return pay

    }
    catch (error) {
        throw error
    }

}

exports.addInvoiceItem = async (customerId, invoiceId, quantity, price, description) => {

    try {

        const taxRate20 = await this.initTaxRate20();
        const taxId = taxRate20.id;

        const invoiceItem = await stripe.invoiceItems.create({
            customer: customerId,
            currency: 'eur',
            amount: quantity * price,
            description: description,
            invoice: invoiceId,
            tax_rates: [taxId]
        });

        return invoiceItem
    }
    catch (error) {
        throw error
    }
}

exports.createRate = async (req, res) => {
    try {
        const { percentage, displayName, description, inclusive } = req.body
        if (!percentage || !displayName) throw ({ code: 400, message: "percentage and displayName are required" })

        const taxRate = await stripe.taxRates.create({
            display_name: displayName,
            description: description || displayName + percentage + '%',
            percentage: percentage,
            inclusive: inclusive || false,
        });

        res.status(200).json({ res: taxRate })
    }
    catch (err) {
        throw err
    }
}

/**
 * For monthly subscription
 * @param {*} date 
 * @returns 
 */
exports.chargeAllAccounts = async date => {

    let today = null

    if (!date) today = new Date()
    else today = new Date(date)

    if (today.getDate() > 28) return

    const currentMonth = today.getMonth()
    const currentYear = today.getFullYear()

    const oneMonthAgo = new Date()
    oneMonthAgo.setDate(today.getMonth() - 1)

    try {
        // get free pack
        const freePack = await Pak.findOne({ name: "Free" })
        
        const kapMasterPak = await Pak.findOne({ name: "Kapmaster" }) 
        
        const arr = []
        if(freePack) arr.push(freePack._id)
        if(kapMasterPak) arr.push(kapMasterPak._id)

        // egt all non free pak accounts
        const accounts = await Account.find({ pak: { $nin: arr }, isActive: true }).populate('users.user')

        // filter accounts to charge only those with day of subscription = day of today (but the month and year are different)
        const accountsToCharge = accounts.filter(account => {

            const subscribedAt = new Date(account.subscribedAt)
            const subDay = subscribedAt.getDate()
            const subMonth = subscribedAt.getMonth()
            const subYear = subscribedAt.getFullYear()
            const todayDay = today.getDate()
            const todayMonth = today.getMonth()
            const todayYear = today.getFullYear()

            const isSuscribedToday = subDay === todayDay && subMonth === todayMonth && subYear === todayYear

            const activePakCondition = account.pakStatus !== "inactive"

            const dayCondition = today.getDate() < 28 ? subDay === today.getDate() : subDay >= 28

            return !isSuscribedToday && activePakCondition && dayCondition && (subMonth !== currentMonth || subYear !== currentYear)
        })


        let paymentErrorsCount = []

        let csvLines = "account_id;pak_name;variation_name;sub_amount;total;invoicing_name;email;phone;paid\r\n";

        for (const account of accountsToCharge) {

            const lines = [];
            const pakLine = { quantity: 1, price: account.pak.variation.price, description: `renouvellement ${account.pak.name} - ${account.pak.variation.name}` }

            if (account.pakStatus === "active") lines.push(pakLine)

            const pakPrice = (account.pak.variation.price / 100)*1.2
            const pakName = account.pak.name
            const variationName = account.pak.variation.name

            // charge and update account
            try {
                const pay = await this.charge(account.stripeCustomerId, lines, "Renouvellement de votre abonnement Kapflow")
                const receipt = await this.getReceiptFromChargeId(pay.charge)
                const invoiceDescription = account.pakStatus === 'paused' ? `cancellation regul Pak ${account.pak.name}` : `renewal Pak ${account.pak.name}`

                // add invoice link to account
                await accountService.saveInvoice(account, account.pak._id, pay, invoiceDescription, pay.total, "paid", pay.invoice, receipt?.receipt_url)

                const mailVars = {
                    pakName: account.pak.name,
                    pakPrice: account.pak.variation.price / 100,
                    variationName: account.pak.variation.name,
                    total: pay.total / 100,
                    invoiceUrl: pay.invoice_pdf,
                    invoiceUrlHosted: pay.hosted_invoice_url,
                }

                csvLines += `${account.id};${pakName};${variationName};${pakPrice};${pay.total / 100};${account.invoicingName};${account.users[0].user.email};${account.phone};${pay.paid}\r\n`;
                mailService.sendMailWithTemplate(account.users[0].user.email, mailVars, account.statusPak === 'paused' ? 'cancellation-regul' : "renewal")
            }
            catch (error) {
                console.error(error)
                // if default payment -> save invoice and send mail to the client
                if (error?.type === "StripeInvalidRequestError") {

                    isPaymentFailed = true
                    const unpaidInvoices = await this.getAndSaveUnpayedInvoices(account, account.pakStatus === 'paused' ? `cancellation regul Pak ${account.pak.name}` : `renewal Pak ${account.pak.name}`)
                    if (unpaidInvoices.errors.length > 0) throw ({ code: 500, message: "error while saving invoices" })

                    const mailVars = {
                        reason: "le renouvellement de votre abonnement Kapflow",
                        dashboardLink: process.env.FRONT_URL_DEV,
                    }

                    const user = account.users[0].user

                    mailService.sendMailWithTemplate(user.email, mailVars, "default-payment")
                    paymentErrorsCount.push({ account: account.id, name: account.invoicingName, error: error })
                    const totalAmountDue = unpaidInvoices.accountUnpaidInvoices.reduce((acc, invoice) => acc + invoice.amount, 0)
                    csvLines += `${account.id};${pakName};${variationName};${pakPrice};${totalAmountDue};${account.invoicingName};${account.users[0].user.email};${account.phone};non\r\n`;
                }
                continue
            }
            
            // const newActivities = []
            // if(account.pakStatus === "paused") newActivities.push(accountService.createActivity("sub", {sub: "paused", pak: account.pak}))
            // if(isPaymentFailed) newActivities.push(accountService.createActivity("payment", {payment: "fail", object: "renouvellement de abonnement", amount: pay.total}));

            // update account
            const updatedAccount = {
                _id: account.id,
                pakStatus: account?.pakStatus === "paused" ? 'inactive' : account.pakStatus,
                updatedAt: Date.now(),
                monthContactCount: 0,
                // $push: { activity: [...newActivities] }
            }
            if(account.pakStatus === "paused") updatedAccount.pak = freePack.getAccountPak()
            await Account.updateOne({ _id: account.id }, updatedAccount)
        }

        let message = ""
        if (paymentErrorsCount.length > 0) message = "il y a eu des problèmes de paiement avec " + paymentErrorsCount.length + " comptes" + "/" + accountsToCharge.length
        else message = `tous les comptes ont été facturés (${accountsToCharge.length} comptes)`

        const csvFilePath = path.join(__dirname, '..', 'charge.csv');

        await fs.writeFile(csvFilePath, csvLines, "utf-8", (err) => {
            if (err) console.error(err);
            else console.info("Csv created");
        });
        const attachments = [{ filename: 'charge_date.csv', path: 'charge.csv' }]
        mailService.sendMailWithTemplate(process.env.DEFAULT_MAIL, { message: message }, "to-admin", "Compte rendu de facturation automatique", attachments)

    }
    catch(err) {
        console.error(err)
        throw err
    }

}

/**
 * 
 * @param {*} customerId 
 * @param {*} status "all"(default), "paid", "unpaid"
 * @returns 
 */
exports.getCustomerInvoices = async (customerId, status = "all") => {
    try {
        const invoices = await stripe.invoices.list({ customer: customerId })

        if (!invoices?.data || invoices?.data.length === 0) return []

        return status === "all" ? invoices.data : invoices.data.filter(invoice => status === "paid" ? invoice.status === status : invoice.status !== "paid")
    }
    catch (err) {
        throw err
    }
}

exports.payInvoice = async (invoiceId) => {
    try {
        const invoice = await stripe.invoices.pay(invoiceId)
        return invoice
    }
    catch (err) {
        throw err
    }
}

exports.getReceiptFromChargeId = async (chargeId) => {
    try {
        const charge = await stripe.charges.retrieve(chargeId)
        return charge
    }
    catch (err) {
        return null
    }
}

exports.getAndSaveUnpayedInvoices = async (account, invoiceName) => {

    const unpaidInvoices = await this.getCustomerInvoices(account.stripeCustomerId, "unpaid")
    const accountInvoicesIds = account.invoices.map(invoice => invoice.invoiceId)
    const errors = [];
    const accountUnpaidInvoices = []

    for (let i = 0; i < unpaidInvoices.length; i++) {
        if (!accountInvoicesIds.includes(unpaidInvoices[i].id)) {
            try {
                const unpaidInvoice = await accountService.saveInvoice(account, account.pak._id, unpaidInvoices[i], invoiceName, unpaidInvoices[i].amount_due, "unpaid", unpaidInvoices[i].id)
                accountUnpaidInvoices.push(unpaidInvoice)
            }
            catch (error) {
                errors.push({ invoice: unpaidInvoices[i], error: error })
                continue
            }
        }
    }

    return { errors: errors, invoices: unpaidInvoices.length, accountUnpaidInvoices: accountUnpaidInvoices }
}

exports.getNumberOfContactsToChargeFromLastStep = async (account) => {

    const freeContacts = account.pak.maxContacts
    const contacts = account?.monthContactCount - freeContacts

    const steps = config.contacts_steps || []

    const closestStep = steps.reduce((prev, curr) => {
        return (curr - contacts) <= 0 ? curr : prev;
    }, 0);

    const contactsToCharge = contacts - closestStep >= 0 ? contacts - closestStep : 0

    return contactsToCharge
}

exports.initTaxRate20 = async (req, res) => {
    try {
        // check if taxRate already exists
        const existingTaxRate = await stripe.taxRates.list();  
        if(existingTaxRate.data.length > 0) {
            const taxList = existingTaxRate.data.filter(tax => tax.percentage === 20 && tax.display_name === 'TVA 20%' && tax.active === true);
            if(taxList.length > 0) return taxList[0]
        }
        
        const taxRate = await stripe.taxRates.create({
            display_name: 'TVA 20%',
            description: 'TVA 20%',
            inclusive: false,
            percentage: 20,
            active: true
        });
        return taxRate
    }
    catch (error) {
        throw error
    }
}


