const mailService = require("../services/mail")

exports.sendMail = async (req, res, next) => {
    try {
        const subject = req.body.subject || "Nouveau message"
        const content = req.body.text || "Vous avez reçu un nouveau message"
        const recipient = req.body.recipient || null

        if(!recipient) throw({code:400, message: "missing recipient"})

        await mailService.sendMail(recipient, subject, content)
        res.status(200).json({message: "mail sent"})
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while sending mail"
        res.status(code).json({message: message})
    }
}

exports.sendMailWithTemplate = async (req, res, next) => {
    try {

        const template  = req.body.template || null
        const recipient = req.body.recipient || null
        const vars      = req.body.vars || null

        if(!recipient) throw({code:400, message: "missing recipient"})
        if(!template) throw({code:400, message: "missing template name"})

        await mailService.sendMailWithTemplate(recipient, vars, template)
        res.status(200).json({message: "mail sent"})
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while sending mail"
        res.status(code).json({message: message})
    }

}