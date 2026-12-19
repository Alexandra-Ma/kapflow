const Contact = require('../models/Contact');
const { createKapContact, formatContactFromFacebook } = require('../services/contact');
const config = require('../kapflow.config');
const Kap = require('../models/Kap');

exports.getFacebook = async (req, res, next) => {
    if (
        req.query['hub.mode'] == 'subscribe' &&
        req.query['hub.verify_token'] == "kapflowToken"
    ) {
        res.send(req.query['hub.challenge']);
    } else {
        res.sendStatus(400);
    }
}

exports.postFacebook = async (req, res, next) => {

    // req.body from facebook example
    // array(
    //     "object" => "page",
    //     "entry" => array(
    //       "0" => array(
    //         "id" => 153125381133,
    //         "time" => 1438292065,
    //         "changes" => array(
    //           "0" => array(
    //             "field" => "leadgen",
    //             "value" => array(
    //               "leadgen_id" => 123123123123,
    //               "page_id" => 123123123,
    //               "form_id" => 12312312312,
    //               "adgroup_id" => 12312312312,
    //               "ad_id" => 12312312312,
    //               "created_time" => 1440120384
    //             )
    //           ),
    //           "1" => array(
    //             "field" => "leadgen",
    //             "value" => array(
    //               "leadgen_id" => 123123123124,
    //               "page_id" => 123123123,
    //               "form_id" => 12312312312,
    //               "adgroup_id" => 12312312312,
    //               "ad_id" => 12312312312,
    //               "created_time" => 1440120384
    //             )
    //           )
    //         )
    //       )
    //     )
    //   )

    try {
        const fbLeadsArray = req.body?.entry[0].changes || []

        if (fbLeadsArray.length === 0) throw ({ code: 400, message: "no leads found" })

        const errorMessages = []

        for (const leadObject of fbLeadsArray) {


            console.log(leadObject);
            try {
                if (leadObject.field !== "leadgen") continue;
                const lead = leadObject.value
                const fbFormId = lead.form_id

                // if no kap has the form_id, continue
                const kap = await Kap.findOne({ 'connectors.facebook.form_id': fbFormId }).populate("account")
                if (!kap) continue;

                const contactSaved = await Contact.findOne({ 'customFields.form_id': fbFormId, 'customFields.leadgen_id': lead.leadgen_id })
                if (contactSaved) continue;

                //https://developers.facebook.com/docs/marketing-api/guides/lead-ads/retrieving/
                const response = await fetch(`https://graph.facebook.com/v19.0/${lead.leadgen_id}?access_token=${kap.account.facebookToken}`)
                if (!response.ok) throw ({ code: 500, message: "error while getting lead data from facebook" })

                const leadData = await response.json()

                const contact = await formatContactFromFacebook(leadData, lead.form_id)

                const newContact = new Contact(contact)

                await createKapContact(newContact)
            }
            catch (error) {
                console.log(error)
                errorMessages.push(error.message)
                continue;
            }
        }
        const message = errorMessages.length === 0 ? "all contacts saved" : errorMessages.join(', ')
        res.status(201).json({ message: message })
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while saving new contact"

        res.status(code).json({ message: message })
    }
}

exports.getLLToken = async (req, res, next) => {

    // https://developers.facebook.com/docs/facebook-login/guides/access-tokens/get-long-lived/

    // get access-token from headers
    const accessToken = req.headers['access-token']
    if (!accessToken) return res.status(400).json({ message: "access-token is required" })

    try {
        const response = await fetch(`https://graph.facebook.com/v19.0/oauth/access_token?grant_type=fb_exchange_token&client_id=${config.facebook.app_id}&client_secret=${config.facebook.app_secret}&fb_exchange_token=${accessToken}`)
        if (!response.ok) throw ({ code: 500, message: "error while getting long-lived token from facebook" })

        const data = await response.json()

        res.status(200).json({ message: "long-lived token saved", data: data })
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while getting long-lived token"

        res.status(code).json({ message: message })
    }
}