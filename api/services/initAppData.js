const Pak = require("../models/Pak")
const PakFeature = require("../models/PakFeature")
const PakVariation = require("../models/PakVariation")
const User = require("../models/User")
const stripeService = require("./stripe")
const userService = require("./user")

exports.initData = async () => {
    try {
        await this.initPakFeatures()
        await this.initPaks()
        await this.initUploadsFolder()
        await stripeService.initTaxRate20()
        await userService.initKapmasters()
    }
    catch(err) {
        console.log(err)
    }

}

exports.initPakFeatures = async () => {

    const features = []

    const smsSendernameDb = await PakFeature.findOne({name: 'sms_sendername'})
    if(!smsSendernameDb) {
        const smsSendername = new PakFeature({
            label: 'SMS Expédieteur',
            name: 'sms_sendername',
            description: "Personnalisation de l'envoi des sms avec un nom d'expéditeur."
        })
        const featureSendername = await smsSendername.save()
        features.push(featureSendername)
    }
    else features.push(smsSendernameDb)


    const webhookDb = await PakFeature.findOne({name: 'webhook'})
    if(!webhookDb) {
        const webhook = new PakFeature({
            label : 'Webhook',
            name: 'webhook',
            description: 'Connexion à des services externes pour automatiser des actions.'
        })
        const featureWebhook = await webhook.save()
        features.push(featureWebhook)
    }
    else features.push(webhookDb)

    const facebookFormsDb = await PakFeature.findOne({name: 'facebook_forms'})
    if(!facebookFormsDb) {
        const facebookForms = new PakFeature({
            label: 'Facebook Forms',
            name: 'facebook_forms',
            description: 'Connexion des facebook forms'
        })
        const featureFacebook = await facebookForms.save()
        features.push(featureFacebook)
    }
    else features.push(facebookFormsDb)

    const googleFormsDb = await PakFeature.findOne({name: 'query_parameters'})
    if(!googleFormsDb) {
        const queryParams = new PakFeature({
            label: 'Variables dans les liens (email et téléphone)',
            name: 'query_parameters',
            description: 'Intégration de paramètres dans vos liens pour suivre les conversions.'
        })
        const featureQueryParams = await queryParams.save()
        features.push(featureQueryParams)
    }
    else features.push(googleFormsDb)

    return features
}

exports.initPaks = async () => {
    try {
        await this.initFreePack()
        await this.initPremiumPak()
        await this.initKapMasterPak()
    }
    catch(err) {
        console.log(err)
        throw(err)
    }

}

exports.initFreePack = async () => {

    try {

        let features = await PakFeature.find()
        if(!features || features.length === 0) features = await this.initPakFeatures()
    
        const freePakFeatures = features.map(f => ({feature: f._id, isActive: false}))
    
        const isFreeDb = await Pak.findOne({name: 'Free'})
        if(isFreeDb) return isFreeDb

        let freeVariation = await PakVariation.findOne({name: 'Free'})
        if(!freeVariation) {
            freeVariation = new PakVariation({
                name: 'Free',
                price: 0,
                maxContacts: 3,
                maxKaps: 1,
            })
            await freeVariation.save()
        }
        
        const newFreePack = new Pak({
            name: 'Free',
            price: 0,
            maxContacts: 3,
            contactPrice: 15,
            maxKaps: 1,
            isPublished: true,
            description: "Aucun paiement requis",
            features: freePakFeatures,
            variations: [freeVariation._id]
        })


        const saveFreePack = await newFreePack.save()
    
        if(!saveFreePack) throw({code:500, message: "error while saving free pack"})
        else {
            return saveFreePack
        }
    }
    catch(err) {
        console.log(err)
    }
}

exports.initPremiumPak = async () => {
    try {
        let features = await PakFeature.find()
        if(!features || features.length === 0) features = await this.initPakFeatures()
    
        const premiumPakFeatures = features.map(f => ({feature: f._id, isActive: true}))
    
        const isPremiumDb = await Pak.findOne({name: 'Premium'})
        if(isPremiumDb) return isPremiumDb

        const variations = [
            {max: 100, price: 1666, name: 'Premium 100 contacts'},
            {max: 500, price: 8000, name: 'Premium 500 contacts'},
            {max: 1000, price: 15000, name: 'Premium 1000 contacts'},
            {max: 3000, price: 40000, name: 'Premium 3000 contacts'},
        ]
        const variationsIds = []
        for(const variation of variations) {
            const isVariationDb = await PakVariation.findOne({name: `Premium ${variation.max} contacts`})
            if(isVariationDb) variationsIds.push(isVariationDb._id)
            else {
                const newVariation = new PakVariation({
                    name: `Premium ${variation.max} contacts`,
                    price: variation.price,
                    maxContacts: variation.max,
                    maxKaps: 10,
                })
                await newVariation.save()
                variationsIds.push(newVariation._id)}
        }

        const newPremiumPack = new Pak({
            name: 'Premium',
            price: 1666,
            maxContacts: 100,
            contactPrice: 12,
            maxKaps: 10,
            isPublished: true,
            description: "Idéal pour les TPE et freelances qui génèrent un faible volume de leads",
            features: premiumPakFeatures,
            variations: variationsIds
        })
        await newPremiumPack.save()
    }
    catch(err) {
        console.log(err)
    }
}

exports.initKapMasterPak = async () => {

    try {
        let features = await PakFeature.find()
        if(!features || features.length === 0) features = await this.initPakFeatures()
    
        const pakFeatures = features.map(f => ({feature: f._id, isActive: true}))
    
        const isKapmasterPakDb = await Pak.findOne({name: 'Kapmaster'})
        if(isKapmasterPakDb) return isKapmasterPakDb

        let kapmasterVariation = await PakVariation.findOne({name: 'Kapmaster'})
        if(!kapmasterVariation) {
            kapmasterVariation = new PakVariation({
                name: 'Kapmaster',
                price: 0,
                maxContacts: 999999999,
                maxKaps: 9999,
            })
            await kapmasterVariation.save()
        }
        
    
        const kapmasterPakPack = new Pak({
            name: 'Kapmaster',
            price: 0,
            maxContacts: 10000,
            contactPrice: 0,
            maxKaps: 1000,
            isPublished: false,
            description: "Kapmasters pak",
            features: pakFeatures,
            variations: [kapmasterVariation._id]
        })
        await kapmasterPakPack.save()
    }
    catch(err) {
        console.log(err)
    }

}

exports.initUploadsFolder = async () => {

    try {
        const fs = require('fs')
        const path = require('path')
    
        const publicPath = path.join(__dirname, '../public');
        const uploadsPath = path.join(publicPath, 'uploads');
    
        if (!fs.existsSync(publicPath)) fs.mkdirSync(publicPath);
        if (!fs.existsSync(uploadsPath)) fs.mkdirSync(uploadsPath);
    }
    catch(err) {
        console.log(err)
    }
}

