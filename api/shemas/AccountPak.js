const mongoose = require('mongoose');
const AccountPakVariationSchema = require('./AccountPakVariation').schema

const AccountPakSchema = mongoose.Schema(
    {
    name: { type: String, required: true },
    nameNormalized: { type: String },
    variation: {type: AccountPakVariationSchema},
    features: [{
        _id: false,
        feature : {type : mongoose.Schema.Types.ObjectId, ref: 'PakFeature'},
        isActive: {type: Boolean, default: false},
    }]
},
{ __v: false })

AccountPakSchema.methods.toJSON = function() {
    
        var obj = this.toObject();
        obj.id = obj._id
    
        delete obj.__v
        delete obj._id
        
        return obj;
}


module.exports = { schema: AccountPakSchema }