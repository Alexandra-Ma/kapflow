const authServices = require('../services/auth')


module.exports = (role) => {

    return async (req, res, next) => {
        if (process.env.DESACTIVE_AUTH_MIDDLEWARE === "true") return next()

        try {
            // reurn user or throw error
            const user = await authServices.getUserFromToken(req.headers?.authorization?.split(' ')[1])
            const isKapMaster = user.roles.includes("kapmaster")

            const accountId = req.headers.accountid || ""

            // if no matching, throw error
            if(!isKapMaster)await authServices.isUserMactchingAccount(user, accountId, role)

            req.user = user

            next()
        }
        catch (error) {
            if (error.expiredAt)
                return res.status(401).json({})
            const code = error?.code || 500
            const message = error?.message || "error while authenticating (middleware)"
            res.status(code).json({ message: message })
        }
    }
}

