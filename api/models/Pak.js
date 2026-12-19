const mongoose = require('mongoose');

const PakSchema = mongoose.Schema({
    name: { type: String, required: true},
    nameNormalized: { type: String },
    variations: [{ type: mongoose.Schema.Types.ObjectId, ref: 'PakVariation' }],

    features: [{
        _id: false,
        feature : {type : mongoose.Schema.Types.ObjectId, ref: 'PakFeature'},
        isActive: {type: Boolean, default: false},
    }],
    isPublished: { type: Boolean, default: false },
    description: { type: String },
    createdAt: { type: Date, default: Date.now, immutable: true },
    updatedAt: { type: Date, default: Date.now },
})

PakSchema.methods.toJSON = function() {
    
        var obj = this.toObject();
        obj.id = obj._id
    
        delete obj.__v
        delete obj._id
        
        return obj;
}

PakSchema.methods.getAccountPak = function ( variationId ) {

    try {
        let variationIdx = 0
        if(variationId) {
            variationIdx = this.variations.findIndex( (variation) => variation._id.toString() === variationId )
            if(variationIdx === -1) variationIdx = 0
        }

        return {
            name: this.name,
            nameNormalized: this.nameNormalized,
            variation: this.variations[variationIdx],
            features: this.features
        }
    }
    catch(error) {
        throw error
    }   
    

}

module.exports = mongoose.model('Pak', PakSchema)