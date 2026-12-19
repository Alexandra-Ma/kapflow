const Account = require('../models/Account')
const mongoose = require('mongoose');

module.exports = (resource) => {
    return async (req, res, next) => {
        if (process.env.DESACTIVE_AUTH_MIDDLEWARE === "true") return next()

        try {
            const method = req.method.toLowerCase()

            const user = req.user

            const id = req.params.id || false
            const accountBody = req.body.account || ""
            const bodyReqKeys = Object.keys(req.body)
            const accountId = req.headers.accountid || ""
            const shemaName = resource.charAt(0).toUpperCase() + resource.slice(1)

            const account = await Account.findOne({ _id: accountId })
            if (!account) throw ({ code: 404, message: "account not found" })


            if (resource === 'user') {

                // limit the get all to account's users
                if (method === 'get' && !id) {

                    const usersIds = account.users.map(user => user.user.toString())
                    req.query.limitIds = usersIds
                }

                if (['put', 'delete', 'get'].includes(method) && id) {

                    // check in account.users includes user.id and id
                    const accountUsersIds = account.users.map(user => user.user.toString())
                    const isAllowed = accountUsersIds.includes(id) && accountUsersIds.includes(user.id)

                    if (!isAllowed) throw ({ code: 403, message: "not allowed to access this resource" })
                }
            }
            else if (resource === 'account') {

                // limit the get all to account's users
                if (method === 'get' && !id) req.query['users.user'] = user.id

                else {
                    // get target account from params
                    const ressourceDb = await mongoose.model(shemaName).findOne({ _id: id })
                    if (!ressourceDb) throw ({ code: 404, message: "account not found" })

                    // for put / del / get one, check if user is in account.users
                    const accountUsersIds = ressourceDb.users.map(user => user.user.toString())
                    const isAllowed = accountUsersIds.includes(user.id)
                    if (!isAllowed) throw ({ code: 403, message: "not allowed to access this resource" })

                }

            }
            else {
                // put / delete / get one by id
                if (['put', 'delete', 'get'].includes(method) && id) {
                    // get ressource
                    const ressourceDb = await mongoose.model(shemaName).findOne({ _id: id })
                    if (!ressourceDb) throw ({ code: 404, message: "ressource not found" })

                    // compare accountid with resource's acount
                    if (ressourceDb.account.toString() !== accountId) throw ({ code: 403, message: "not allowed to access this resource" })
                }

                // post (exclude cases with upload = formdata -> no req.body available -> cf multer middleware)
                if (method === 'post' && bodyReqKeys.length > 0) {
                    // check if account is the same
                    if (accountBody.toString() !== accountId) throw ({ code: 403, message: "not allowed to access this resource" })
                }

                // if get all -> limit to the account
                if (method === 'get' && !id) req.query.account = accountId
            }


            next()
        }
        catch (error) {
            const code = error?.code || 500
            const message = error?.message || "error while authenticating (middleware)"

            res.status(code).json({ message: message })
        }

    }
}

