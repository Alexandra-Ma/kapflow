const PakVariation = require('../models/PakVariation');

exports.create = async (req,res,next) => {

    try {
        const pakVariationObject = req.body
    
        delete pakVariationObject._id 
        
        const pakVariation = new PakVariation({
            ...pakVariationObject,
        })
        const savePakVariation = await pakVariation.save()
        if(!savePakVariation) throw({message: "pak feature not saved", code:500})
        res.status(201).json(savePakVariation)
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

        const pakVariation = await PakVariation.updateOne({_id:id}, {...req.body, _id: id, updatedAt: new Date()})
        if(!pakVariation) throw({message: "pak feature not updated", code:500})

        const updatedPakVariation = await PakVariation.findOne({_id:id})
        res.status(200).json(updatedPakVariation)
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
    
        const pakVariation = await PakVariation.deleteOne({_id:id})
        if(!pakVariation) throw({message: "pak feature not deleted", code:500})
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
    
        const pakVariation = await PakVariation.findOne({_id:id})
        if(!pakVariation) throw({message: "pak feature not found", code:500})
        res.status(200).json(pakVariation)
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
        const pakVariation = await PakVariation.find(query)
        if(!pakVariation) throw({code:500, message: "error while getting pak features"})
        res.status(200).json(pakVariation)
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while getting pak features"
        res.status(code).json({message: message})
    }
}
