const Account = require('../models/Account')
const pakLimitsService = require('../services/pakLimits')
const Pak = require('../models/Pak')
const Kap = require('../models/Kap')

exports.create = async (req, res, next) => {

    try {
        const accountObject = req.body

        delete accountObject._id

        const account = new Account({
            ...accountObject,
        })

        const savedAccount = await account.save()
        if (!savedAccount) throw ({ message: "account not saved", code: 500 })

        res.status(201).json({ message: "account created" })
    }
    catch (error) {
        const code = error?.code || 500
        const message = error?.message || error || "error while create account"
        res.status(code).json(savedAccount)
    }
}

exports.update = async (req, res, next) => {


    try {
        const id = req.params.id

        const updateAccount = await Account.updateOne({ _id: id }, { ...req.body, _id: id, updatedAt: new Date() })
        if (!updateAccount) throw ({ message: "account not updated", code: 500 })

        const updatedAccount = await Account.findOne({ _id: id })
        res.status(200).json(updatedAccount)
    }
    catch (error) {
        const code = error?.code || 500
        const message = error?.message || error || "error while updating account"
        res.status(code).json({ message: message })
    }


}

exports.delete = async (req, res, next) => {

    try {
        const id = req.params.id
        const deleteAccount = await Account.deleteOne({ _id: req.params.id })
        if (!deleteAccount) throw ({ message: "account not deleted", code: 500 })
        res.status(200).json({ message: "account deleted" })
    }
    catch (error) {
        const code = error?.code || 500
        const message = error?.message || error || "error while deleting account"
        res.status(code).json({ message: message })
    }
}

exports.getOne = async (req, res, next) => {

    try {
        const id = req.params.id
        const account = await Account.findOne({ _id: id })
            .populate({
                path: 'users',
                select: '-password'
            })
            .populate('pak')
            .populate({ path: 'pak', populate: { path: 'features.feature', select: 'name description' } })
        if (!account) throw ({ message: "error while searching account", code: 500 })
        res.status(200).json(account)
    }
    catch (error) {
        const code = error?.code || 500
        const message = error?.message || error || "error while getting account"
        res.status(code).json({ message: message })
    }

}

exports.getAll = async (req, res, next) => {

    try {
        const query = req.query || {}

        const accounts = await Account.find(query)
            .populate('pak')
            .populate({
                path: 'users.user',
                select: '-password'
            })
        if (!accounts) throw ({ message: "accounts not found", code: 400 })
        res.status(200).json(accounts)
    }
    catch (error) {
        const code = error?.code || 500
        const message = error?.message || error || "error while getting accounts"
        res.status(code).json({ message: message })
    }
}

exports.checkAccountLimitByKapId = async (req, res, next) => {

    try {
        const kapId = req.params.id
        if (!kapId) throw ({ message: "kap id not found", code: 400 })
        
        // find kap
        const kap = await Kap.findOne({ _id: kapId }).populate('account')
        if (!kap) throw ({ message: "error while searching kap", code: 500 })

        const pak = kap?.account?.pak || undefined 
        if (!pak) throw ({ message: "error while searching pak", code: 500 })

        const monthContacts = Number.isInteger(kap?.account?.monthContactCount) ? kap.account.monthContactCount : -1
        const pakLimit = Number.isInteger(pak?.variation?.maxContacts) ? pak.variation.maxContacts : -1

        if(monthContacts < 0 || pakLimit < 0) throw({message: "missing account month contacts or pak limit contacts", code: 500})

        const isPakInactive = kap.account.pakStatus === "inactive"
        const isMaxContactsLimitReached = isPakInactive || monthContacts >= pakLimit

        const isUnpaidBills = kap?.account?.invoices && kap.account.invoices.filter(invoice => invoice.status === "unpaid").length > 0

        res.status(200).json({ isLimitReached: isMaxContactsLimitReached, isUnpaidBills: isUnpaidBills })
    }
    catch(error) {
        console.log("error", error)
        const code = error?.code || 500
        const message = error?.message || error || "error while checking account limit"
        res.status(code).json({ message: message })
    }

}
