const mongoose = require('mongoose');

const PakVariationSchema = mongoose.Schema({
    
    name: { type: String, required: true},
    nameNormalized: { type: String },
    price: { type: Number, required: true },
    maxContacts: { type: Number, required: true },
    maxKaps: { type: Number, required: true },

    isPublished: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now, immutable: true },
    updatedAt: { type: Date, default: Date.now },
})

PakVariationSchema.methods.toJSON = function() {
    
        var obj = this.toObject();
        obj.id = obj._id
    
        delete obj.__v
        delete obj._id
        
        return obj;
}

module.exports = mongoose.model('PakVariation', PakVariationSchema)