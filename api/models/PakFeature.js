const mongoose = require('mongoose');

const PakFeatureSchema = mongoose.Schema({ 
    name: { type: String, required: true },
    description: { type: String },
    createdAt: { type: Date, default: Date.now, immutable: true },
    updatedAt: { type: Date, default: Date.now },
})

PakFeatureSchema.methods.toJSON = function() {
    
        var obj = this.toObject();
        obj.id = obj._id
    
        delete obj.__v
        delete obj._id
        
        return obj;
}

module.exports = mongoose.model('PakFeature', PakFeatureSchema)