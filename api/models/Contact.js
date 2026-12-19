const mongoose = require('mongoose');
const { validateEmail, validatePhone } = require('../services/validationUtils')


const contactSchema = mongoose.Schema({
    firstname: { type: String, required: true },
    lastname: { type: String },

    email: { type: String, validate: [validateEmail, 'invalid email'] },

    // phone:   { type: String, required: true, validate: [validatePhone, 'invalid phone number'] },
    // Testing Facebook
    phone: { type: String, required: true },
    kap: { type: mongoose.Schema.Types.ObjectId, ref: 'Kap' },
    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    customFields: { type: Object, required: false },
    resourcesViews: { type: Number, default: 0 },
    origin: { type: String, required: true, enum: ['kapflow', 'facebook'] },

    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
});

contactSchema.methods.toJSON = function () {

    var obj = this.toObject();
    obj.id = obj._id

    delete obj.__v
    delete obj._id

    return obj;
}

module.exports = mongoose.model('Contact', contactSchema)