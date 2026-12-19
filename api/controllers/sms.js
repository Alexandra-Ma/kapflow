const smsService = require('../services/sms')

exports.sendSms = async (req, res, next) => {
    try {
        smsService.sensSms(req.body)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while sending sms"
        res.status(code).json({ message: message })
    }
}