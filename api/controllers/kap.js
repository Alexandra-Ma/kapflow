const Kap = require('../models/Kap')
const fileService = require('../services/file')

exports.getOne = async (req, res, next) => {

    try {
        const id = req.params.id
        const kap = await Kap.findOne({ _id: id }).populate("account")
        if (!kap) throw ({ message: "kap not found", code: 500 })
        res.status(200).json(kap)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while getting kap"
        res.status(code).json({ message: message })
    }
}

exports.getAll = async (req, res, next) => {

    try {
        const query = req.query || {}
        const kaps = await Kap.find(query)
        if (!kaps) throw ({ code: 500, message: "error while getting kaps" })
        res.status(200).json(kaps)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while getting kaps"
        res.status(code).json({ message: message })
    }
}

exports.create = async (req, res, next) => {

    try {

        if (req.body?.connectors) {
            req.body.connectors = JSON.parse(req.body.connectors);
        }
        const kapObject = req.body

        delete kapObject._id

        const kap = new Kap(kapObject)

        const saveKap = await kap.save()
        if (!saveKap) throw ({ message: "kap not saved", code: 500 })

        res.status(201).json(saveKap)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while creating new kap"
        res.status(code).json({ message: message })
    }
}

exports.update = async (req, res, next) => {

    try {
        const id = req.params.id
        const kap = await Kap.findOne({ _id: id })
        if (!kap) throw ({ message: "kap not found", code: 500 })

        // remove old files for updated fields
        const newBgUrl = req.body.bgUrl || null
        if (newBgUrl) await fileService.removeFile(kap.bgUrl)

        const newLogoUrl = req.body.logoUrl || null
        if (newLogoUrl) await fileService.removeFile(kap.logoUrl)

        const newRessourceUrl = req.body.ressourceUrl || null
        if (newRessourceUrl) await fileService.removeFile(kap.ressourceUrl)

        // update kap
        if (req.body?.connectors)
            req.body.connectors = JSON.parse(req.body.connectors);

        const updatekap = await Kap.updateOne({ _id: id }, { ...req.body, _id: id, updatedAt: new Date() }, { runValidators: true })
        if (!updatekap) throw ({ message: "kap not updated", code: 500 })

        // get updated kap
        const updatedKapData = await Kap.findOne({ _id: id })
        res.status(200).json(updatedKapData)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while updating kap"
        res.status(code).json({ message: message })
    }
}

exports.delete = async (req, res, next) => {

    try {
        const id = req.params.id
        const kap = await Kap.findOne({ _id: id })
        if (!kap) throw ({ message: "kap not found", code: 500 })

        // remove all files
        const bgUrl = kap.bgUrl
        const logoUrl = kap.logoUrl
        const ressourceUrl = kap.ressourceUrl

        if (bgUrl) await fileService.removeFile(bgUrl)
        if (logoUrl) await fileService.removeFile(logoUrl)
        if (ressourceUrl) await fileService.removeFile(ressourceUrl)

        // remove kap
        const delkap = await Kap.deleteOne({ _id: id })
        if (!delkap) throw ({ message: "kap not deleted", code: 500 })

        res.status(200).json({ message: "kap deleted" })
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while deleting kap"
        res.status(code).json({ message: message })
    }
}

exports.incrementViews = async (req, res, next) => {

    try {
        const id = req.params.id
        const kap = await Kap.findOne({ _id: id })
        if (!kap) throw ({ message: "kap not found", code: 404 })

        const incrementViews = await Kap.updateOne({ _id: id }, { views: kap.views + 1 })
        if (!incrementViews) throw ({ message: "kap views not incremented", code: 500 })

        res.status(200).json({ message: "kap views incremented" })
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || "error while incrementing kap views"
        res.status(code).json({ message: message })
    }
}


