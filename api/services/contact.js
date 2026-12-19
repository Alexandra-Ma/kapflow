const Account = require("../models/Account")
const Kap = require("../models/Kap")
const Pak = require("../models/Pak")
const mailService = require('../services/mail')
const smsService = require('../services/sms')

exports.createKapContact = async (contact) => {

    try {
        const successMessage = []

        const savedContact = await contact.save()
        if (!savedContact) throw ({ code: 500, message: "contact not saved" })

        const mercureUrl = process.env.MERCURE_URL;
        const contactToMercure = { firstname: contact.firstname }
        const options = {
            method: 'POST',
            headers: {
                'Content-Type': 'application/x-www-form-urlencoded',
                'Authorization': `Bearer ${process.env.MERCURE_PUBLISHER_JWT}`
            },
            // Utilisez query string pour encoder les paramètres de la requête
            body: new URLSearchParams({
                topic: "/contact",
                data: JSON.stringify(contactToMercure)
            }).toString()
        };
        fetch(mercureUrl, options).then((res) => {
            return res;
        })

        successMessage.push("contact created")

        // get kap from contact.kap
        const kap = await Kap.findOne({ _id: contact.kap })
        if (!kap) throw ({ code: 400, message: "kap not found" })

        // get pak features 
        const account = await Account.findOne({ _id: contact.account })
            .populate('pak')
            .populate({
                path: 'pak',
                populate: {
                    path: 'features.feature'
                }
            });

        if (!account || !account?.pak?.features || account?.pak?.features.length === 0) throw ({ code: 400, message: "cannot find the pak or features pak for this account" })
        const features = account.pak.features
        const isSendernameActive = features.find(f => f.feature.name === "sms_sendername")?.isActive || false
        const isWebhook = features.find(f => f.feature.name === "webhook")?.isActive || false
        const isQueryParams = features.find(f => f.feature.name === "query_parameters")?.isActive || false

        // send sms
        if (contact.phone) {
            let redirectionUrl = (process.env.NODE_ENV === "dev" ? process.env.FRONT_URL_DEV : process.env.FRONT_URL_PROD) + "/ressource?c=" + contact._id
            if (isQueryParams) {
                if (kap.isQueryParamPhone && contact?.phone) redirectionUrl += "&phone=" + contact.phone
                if (kap.isQueryParamEmail && contact?.email) redirectionUrl += "&email=" + contact.email
            }
            const sendername = (isSendernameActive && kap.smsSenderName) ? kap.smsSenderName : "38150"

            smsService.sendSpotHitSms({
                destinataires: contact.phone,
                message: "Votre lien : " + redirectionUrl,
                expediteur: sendername
            })
                .then(() => console.info("resource sms sent"))
                .catch((error) => console.error("error while sending resource sms", error))
        }

        // send email
        const recipients = kap?.toNotifyEmails || []

        if (recipients.length === 0) successMessage.push("no email to send")
        else {

            const templateVars = {
                kapname: kap.name,
                dashboardUrl: process.env.FRONT_URL_DEV,
                contact: contact
            }

            if (process.env.NODE_ENV === "dev") mailService.sendMailWithTemplate(process.env.DEFAULT_RECIPIENT, templateVars, "new-contact")
            else {
                await Promise.all(
                    recipients.map(async (recipient) => await mailService.sendMailWithTemplate(recipient, templateVars, "new-contact"))
                );
            }
            successMessage.push("email(s) sent")
        }

        // push resource
        if (isWebhook && kap.redirectionUrl) {

            const response = await fetch(kap.redirectionUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(contact),
            })

            if (!response.ok) {
                const errorData = await response.json();
                throw ({ code: 500, message: errorData.message })
            }

            successMessage.push("resource pushed")
        }
        else successMessage.push("no resource to push")

        return { message: successMessage.join(', '), contact: savedContact }
    }
    catch (error) {
        throw error
    }
}

exports.formatContactFromFacebook = async (facebookContact, form_id) => {

    // facebookContact example
    // {
    //     "created_time": "2015-02-28T08:49:14+0000", 
    //     "id": "<LEAD_ID>", 
    //     "ad_id": "<AD_ID>",
    //     "form_id": "<FORM_ID>",
    //     "field_data": [{
    //       "name": "car_make",
    //       "values": [
    //         "Honda"
    //       ]
    //     }, 
    //     {
    //       "name": "full_name", 
    //       "values": [
    //         "Joe Example"
    //       ]
    //     }, 
    //     {
    //       "name": "email", 
    //       "values": [
    //         "joe@example.com"
    //       ]
    //     },
    //     {
    //       "name": "selected_dealer", 
    //       "values": [
    //         "99213450"
    //       ]
    //     }],
    //     ...
    //   }

    try {
        // find kap by id from formId
        const kap = await Kap.findOne({ "connectors.facebook.form_id": form_id })
        if (!kap) throw ({ code: 400, message: "kap not found" })

        const mapping = kap.connectors?.facebook?.mapping || null
        if (!mapping) throw ({ code: 400, message: "mapping not found" })

        const fbLeadData = facebookContact.field_data || []

        return {
            firstname: fbLeadData.find(field => field.name === mapping.firstname)?.values[0] || "",
            lastname: fbLeadData.find(field => field.name === mapping.lastname)?.values[0] || "",
            email: fbLeadData.find(field => field.name === mapping.email)?.values[0] || "",
            phone: fbLeadData.find(field => field.name === mapping.phone)?.values[0] || "",
            origin: "facebook",
            kap: kap._id,
            account: kap.account,
            customFields: facebookContact
        }
    }
    catch (error) {
        throw error
    }

}