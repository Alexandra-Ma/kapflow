const User = require('../models/User')

exports.createUser = async (req,res,next) => {

    try {
        const userObject = req.body

        if(!process.env.DESACTIVE_AUTH_MIDDLEWARE) {
            const reqUser = req.user
            const reqUserRoles = reqUser?.roles || []
            if(userObject.roles.includes('kapmaster') && reqUserRoles.includes('kapmaster')) throw({code:403, message: "this user is not allowed"})
        }

        
        delete userObject._id // remove auto generated id in the body
        
        const user = await new User({
            ...userObject,
            //picture: `${req.protocol}://${req.get('host')}/images${req.file.filename}`
        })        
        const savedUser = await user.save()
        if(!savedUser) throw({code:500, message: "error while saving user"})
        
        res.status(201).json(savedUser)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || error || "error while creating user"
        res.status(code).json({message: message})
    }

}

exports.updateUser = async (req, res, next) => {

    try {
        const id = req.params.id

        if(!process.env.DESACTIVE_AUTH_MIDDLEWARE) {
            if(!req.user.roles.includes('kapmaster')) delete req.body.email
        }
        else delete req.body.email
    
        const user = await User.updateOne({_id:id}, {...req.body, _id: id, updatedAt: new Date()})
        if(!user) throw({code:500, message: "error while updating user"})

        const updatedUser = await User.findOne({_id:id})
        res.status(200).json(updatedUser)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || error || "error while creating user"
        res.status(code).json({message: message})
    }
}

exports.deleteUser = async (req, res, next) => {

    try {
        const id = req.params.id
    
        const user = await User.deleteOne({_id:id})
        if(!user) throw({code:500, message: "error while deleting user"})

        //TODO: get all accounts -> if only this user -> desactive account / else -> remove user from account
        res.status(200).json({message: "user deleted"})
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || error || "error while creating user"
        res.status(code).json({message: message})
    }
}

exports.getOneUser = async (req, res, next) => {

    try {
        const id = req.params.id
    
        const user = await User.findOne({_id:id})
        if(!user) throw({code:500, message: "error while getting user"})
        res.status(200).json(user)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || error || "error while creating user"
        res.status(code).json({message: message})
    }
}

exports.getAllUsers = async (req, res, next) => {

    try {
        const limitIds = req.query.limitIds 
        if(limitIds) req.query._id = {$in: limitIds}
        delete req.query.limitIds

        const query = req.query || {}
        const users = await User.find(query)
        if(!users) throw({code:500, message: "error while getting users"})
        res.status(200).json(users)
    }
    catch (error) {
        let code = error?.code || 500
        const message = error?.message || error || "error while creating user"
        res.status(code).json({message: message})
    }
}