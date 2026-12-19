const PakFeature = require('../models/PakFeature');

exports.create = async (req,res,next) => {

    try {
        const pakFeatureObject = req.body
    
        delete pakFeatureObject._id 
        
        const pakFeature = new PakFeature({
            ...pakFeatureObject,
        })
        const savePakFeature = await pakFeature.save()
        if(!savePakFeature) throw({message: "pak feature not saved", code:500})
        res.status(201).json(savePakFeature)
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while creating new pak feature"
        res.status(code).json({message: message})
    }
}

exports.update = async (req, res, next) => {

    try {
        const id = req.params.id

        const pakFeature = await PakFeature.updateOne({_id:id}, {...req.body, _id: id, updatedAt: new Date()})
        if(!pakFeature) throw({message: "pak feature not updated", code:500})

        const updatedPakFeature = await PakFeature.findOne({_id:id})
        res.status(200).json(updatedPakFeature)
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while updating pak feature"
        res.status(code).json({message: message})
    }
}

exports.delete = async (req, res, next) => {

    try {
        const id = req.params.id
    
        const pakFeature = await PakFeature.deleteOne({_id:id})
        if(!pakFeature) throw({message: "pak feature not deleted", code:500})
        res.status(200).json({message: "pak feature deleted"})
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while deleting pak feature"
        res.status(code).json({message: message})
    }
}

exports.getOne = async (req, res, next) => {

    try {
        const id = req.params.id
    
        const pakFeature = await PakFeature.findOne({_id:id})
        if(!pakFeature) throw({message: "pak feature not found", code:500})
        res.status(200).json(pakFeature)
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while getting pak feature"
        res.status(code).json({message: message})
    }
}

exports.getAll = async (req, res, next) => {

    try {
        const query = req.query || {}     
        const pakFeatures = await PakFeature.find(query)
        if(!pakFeatures) throw({code:500, message: "error while getting pak features"})
        res.status(200).json(pakFeatures)
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while getting pak features"
        res.status(code).json({message: message})
    }
}
