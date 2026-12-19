const Kap = require('../models/Kap')

// returns true if the max contacts limit is reached for the current month
exports.isMaxContactsLimitReached = async (account) => {

    try {
        const accountMonthContacts = (Number.isInteger(account?.monthContactCount) && account?.monthContactCount >= 0) ? account?.monthContactCount : -1
        const pakMaxContacts = account?.pak?.variation?.maxContacts || null

        if(accountMonthContacts < 0 || !pakMaxContacts) throw({code: 500, message: "error while checking contacts limit, missing accountMonthContacts or pakMaxContacts"})
        if(accountMonthContacts >= pakMaxContacts) throw({code: 403, message: "max contacts limit reached"})
        
        account.monthContactCount = account.monthContactCount + 1
        await account.save()

        return true
    }
    catch (error) {
        const code = error?.code || 500
        const message = error?.message || "error while authenticating (middleware)"

        throw ({ code, message })
    }
}

exports.isMaxKapsLimitReached = async (account) => {

    try {
        const accountKapsNumber = await Kap.find({ account: account._id }).countDocuments()
        const maxKaps = account.pak.variation.maxKaps

        if (accountKapsNumber >= maxKaps) throw ({ code: 403, message: "max kaps limit reached" })

        return true
    }
    catch (error) {
        const code = error?.code || 500
        const message = error?.message || "error while checking kaps limit"

        throw ({ code, message })
    }
}
