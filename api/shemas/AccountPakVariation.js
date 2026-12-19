const mongoose = require('mongoose');

const AccountPakVariationSchema = mongoose.Schema(
{
    name: { type: String, required: true},
    nameNormalized: { type: String },
    price: { type: Number, required: true },
    maxContacts: { type: Number, required: true },
    maxKaps: { type: Number, required: true },

    recurrence: { type: String, enum: ['monthly', 'yearly'], default: 'monthly' },
    isPublished: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now, immutable: true },
},
{ __v: false })

AccountPakVariationSchema.methods.toJSON = function() {
    
        var obj = this.toObject();
        obj.id = obj._id
    
        delete obj.__v
        delete obj._id
        
        return obj;
}


module.exports = { schema: AccountPakVariationSchema }