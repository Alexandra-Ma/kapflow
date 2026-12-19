const Pak = require('../models/Pak');

exports.create = async (req,res,next) => {

    try {
        const pakObject = req.body
    
        delete pakObject._id 
        
        const pak = new Pak({
            ...pakObject,
        })
        const savePak = await pak.save()
        if(!savePak) throw({message: "pak not saved", code:500})
        res.status(201).json(savePak)
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while creating new pak"
        res.status(code).json({message: message})
    }
}

exports.update = async (req, res, next) => {

    try {
        const id = req.params.id

        const pak = await Pak.updateOne({_id:id}, {...req.body, _id: id, updatedAt: new Date()})
        if(!pak) throw({message: "pak not updated", code:500})

        const updatedPak = await Pak.findOne({_id:id})
        res.status(200).json(updatedPak)
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while updating pak"
        res.status(code).json({message: message})
    }
}

exports.delete = async (req, res, next) => {

    try {
        const id = req.params.id
    
        const pak = await Pak.deleteOne({_id:id})
        if(!pak) throw({message: "pak not deleted", code:500})
        res.status(200).json({message: "pak deleted"})
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while deleting pak"
        res.status(code).json({message: message})
    }
}

exports.getOne = async (req, res, next) => {

    try {
        const id = req.params.id
    
        const pak = await Pak.findOne({_id:id})
        if(!pak) throw({message: "pak not found", code:500})
        res.status(200).json(pak)
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while getting pak"
        res.status(code).json({message: message})
    }
}

exports.getAll = async (req, res, next) => {

    try {
        const query = req.query || {}     
        const paks = await Pak
                            .find(query)
                            .populate({path: 'features.feature', select:'name description'})
                            .populate({path: 'variations', select:'name description price maxContacts maxKaps'})
        if(!paks) throw({code:500, message: "error while getting paks"})
        res.status(200).json(paks)
    }
    catch(error) {
        let code = error?.code || 500
        const message = error?.message ||  "error while getting paks"
        res.status(code).json({message: message})
    }
}
