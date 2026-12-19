const mongoose = require('mongoose')
const { validateEmail, validatePhone, isPasswordStrong } = require('../services/validationUtils')
const bcrypt = require("bcrypt");
const authServices = require("../services/auth");


const UserSchema = mongoose.Schema({
    email: {type: String, required: [true, "email required"], unique: true, validate: [validateEmail, 'INVALID_EMAIL']},
    password: {type: String, required: true},
    firstname: {type: String, required: true},
    lastname:{type: String, required: true },
    phone: {type: String, required: true, validate: [validatePhone, 'INVALID_PHONE'] },
    roles: [{type: String, enum: ['user', 'admin', 'kapmaster'], required: true }],
    createdAt: {type: Date, default: Date.now, immutable: true},
    updatedAt: {type: Date, default: Date.now}
})

UserSchema.pre('save', function(next) {
    if (!this.isModified('password')) {
        return next();
    }
    try {       
        this.password = bcrypt.hashSync(this.password, 10)
        next()
    }
    catch(error) {
        next(error)
    }
})

UserSchema.methods.toJSON = function() {

    var obj = this.toObject();
    obj.id = obj._id

    delete obj.password;
    delete obj.__v
    delete obj._id
    
    return obj;
}




module.exports = mongoose.model('User', UserSchema)
