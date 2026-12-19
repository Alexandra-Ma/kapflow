const mongoose = require('mongoose');

const KapSchema = mongoose.Schema({

    account: { type: mongoose.Schema.Types.ObjectId, ref: 'Account', required: true },
    name: { type: String, default: function () { return `kap-${this._id}`; } },
    ressourceName: { type: String, required: true },
    ressourceUrl: { type: String, required: true },
    logoUrl: { type: String, required: true },
    bgUrl: { type: String, required: true },
    smsSenderName: { type: String, default: null, maxLength: 11, default: null },
    toNotifyEmails: { type: Array, default: [] },
    isQueryParamPhone: { type: Boolean, default: false },
    isQueryParamEmail: { type: Boolean, default: false },
    redirectionUrl: { type: String },
    connectors: { type: Object, validate: connectorsValidator },
    views: { type: Number, default: 0 },

    createdAt: { type: Date, default: Date.now, immutable: true },
    updatedAt: { type: Date, default: Date.now },
})

function connectorsValidator(value) {

    if (typeof value !== 'object' || value === null) throw new Error('connectors should be an object');

    const allowedKeys = ['facebook'];

    const keys = Object.keys(value);
    for (const key of keys) {
        if (!allowedKeys.includes(key)) throw new Error('connectors should have the following keys : facebook');
    }

    if (value.facebook) {
        const facebook = value.facebook
        if (typeof facebook !== 'object' || facebook === null) throw new Error('connectors.facebook should be an object');
        if (!facebook.form_id || !facebook.mapping) throw new Error('connectors.facebook should have the following keys : form_id, mapping');

        // check if form_id is a string
        if (typeof facebook.form_id !== 'string') throw new Error('connectors.facebook.form_id should be a string');

        // check if mapping is an object
        if (typeof facebook.mapping !== 'object' || facebook.mapping === null) throw new Error('connectors.facebook.mapping should be an object');
        const mapping = facebook.mapping
        const mappingKeys = Object.keys(mapping)

        // the mapping object should have the following keys : firstname, lastname, email, phone set to string
        const allowedMappingKeys = ['firstname', 'lastname', 'email', 'phone']
        const requiredMappingKeys = ['firstname', 'phone']

        // check if mapping has the required keys with every
        const test = requiredMappingKeys.every(key => mappingKeys.includes(key))

        if (!test) {
            throw new Error(`connectors.facebook.mapping should have at least the following keys : ${requiredMappingKeys.join(', ')}, actually contains : ${mappingKeys.join(', ')}`);

        }


        for (const key of mappingKeys) {
            if (!allowedMappingKeys.includes(key)) throw new Error(`connectors.facebook.mapping can only have the following keys : ${allowedMappingKeys.join(', ')}`);
            if (typeof mapping[key] !== 'string') throw new Error(`mapping fields should be strings`);
        }
    }
    return true;
}


KapSchema.methods.toJSON = function () {

    var obj = this.toObject();
    obj.id = obj._id

    delete obj.__v
    delete obj._id

    return obj;
}

module.exports = mongoose.model('Kap', KapSchema)
