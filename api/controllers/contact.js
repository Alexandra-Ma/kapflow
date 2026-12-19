const Contact = require('../models/Contact');
const { createKapContact, formatContactFromFacebook } = require('../services/contact');
const config = require('../kapflow.config');
const Account = require('../models/Account');
const Kap = require('../models/Kap');

exports.create = async (req, res, next) => {

    try {
        const contact = new Contact({
            ...req.body
        });

        const savedContact = await contact.save()
        if (!savedContact) throw ({ code: 500, message: "contact not saved" })

        // return the created contact
        res.status(201).json(savedContact)

    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while saving new contact"
        res.status(code).json({ message: message })
    }

}

exports.getAll = async (req, res, next) => {

    try {
        const query = req.query || {}

        const contacts = await Contact.find(query)
            .populate('kap')
        if (!contacts) throw ({ code: 500, message: "error while getting contacts" })
        res.status(200).json(contacts)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while getting contacts"
        res.status(code).json({ message: message })
    }
}

exports.getOne = async (req, res, next) => {

    try {
        const contact = await Contact.findOne({ _id: req.params.id })
            .populate('kap')
        if (!contact) throw ({ code: 500, message: "error while getting contact" })
        res.status(200).json(contact)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while getting contact"
        res.status(code).json({ message: message })
    }
}

exports.update = async (req, res, next) => {

    try {
        const contact = await Contact.updateOne({ _id: req.params.id }, { ...req.body, _id: req.params.id })
        if (!contact) throw ({ code: 500, message: "error while updating contact" })

        //return the updated contact datas
        const updatedContact = await Contact.findOne({ _id: req.params.id })
        res.status(200).json(updatedContact)

    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while updating contact"
        res.status(code).json({ message: message })
    }
}

exports.incrementResourceViews = async (req, res, next) => {

    const contactId = req.params.id

    try {
        const contact = await Contact.findOne({ _id: contactId })
        if (!contact) throw ({ code: 500, message: "error while getting contact" })

        const updatedContact = await Contact.updateOne({ _id: contactId }, { resourcesViews: contact.resourcesViews + 1 })
        if (!updatedContact) throw ({ code: 500, message: "error while updating contact" })

        res.status(200).json({ message: "resource views incremented" })
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while updating contact"
        res.status(code).json({ message: message })
    }

}

exports.delete = async (req, res, next) => {

    try {
        const contact = await Contact.deleteOne({ _id: req.params.id })
        if (!contact) throw ({ code: 500, message: "error while deleting contact" })
        res.status(200).json({ message: "contact deleted" })
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while deleting contact"
        res.status(code).json({ message: message })
    }
}

exports.newKapContact = async (req, res, next) => {

    try {
        const contact = new Contact({
            ...req.body,
            origin: "kapflow"
        });
        const saveContact = await createKapContact(contact)
        res.status(201).json(saveContact)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while saving new contact"

        res.status(code).json({ message: message })
    }

}

exports.newFacebookContact = async (req, res, next) => {

    try {
        const fbLeadsArray = req.body?.entry[0].changes || []
        if (fbLeadsArray.length === 0) throw ({ code: 400, message: "no leads found" })

        const errorMessages = []

        // get features of the account's pak
        const form_id = fbLeadsArray[0].value.form_id
        const kap = await Kap.findOne({ "connectors.facebook.form_id": form_id }).populate('account').populate('pak').populate({ path: 'pak.features.feature' })
        const pakFeatures = kap.account.pak.features
        const isFacebookForm = pakFeatures.find(f => f.feature.name === "facebook_forms")?.isActive || false

        // check if the form is active
        if (!kap || !isFacebookForm) throw ({ code: 400, message: "kap not found or facebook form is not active" })

        // get the leads
        for (const lead of fbLeadsArray) {
            try {
                const fbFormId = fbLeadsArray[0].value.form_id
                const contactSaved = await Contact.findOne({ 'customFields.form_id': fbFormId, 'customFields.leadgen_id': lead.value.leadgen_id })
                if (contactSaved) continue;

                //https://developers.facebook.com/docs/marketing-api/guides/lead-ads/retrieving/
                const response = await fetch(`https://graph.facebook.com/v19.0/${lead.value.leadgen_id}?access_token=${config.facebook.app_id}|${config.facebook.app_secret}`)
                if (!response.ok) throw ({ code: 500, message: "error while getting lead data from facebook" })

                const leadData = await response.json()

                const contact = await formatContactFromFacebook(leadData)

                await createKapContact(contact)
            }
            catch (error) {
                console.error(error)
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
