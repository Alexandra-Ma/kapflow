const mongoose = require('mongoose');
const Pak = require('./Pak');
const AccountPakSchema = require('../shemas/AccountPak').schema;
const AccountActivitySchema = require('../shemas/AccountActivity').schema;

const { initData } = require('../services/initAppData');

const AccountSchema = mongoose.Schema(
{

    name: { type: String, unique: false, default: 'My account' },
    pak: { type: AccountPakSchema, defaut: undefined },

    invoicingName: { type: String, },
    vatNumber: { type: String, },
    address: { type: String, },
    phone: { type: String, },
    postalCode: { type: String, },
    city: { type: String, },
    country: { type: String, },

    users: [{
        _id: false,
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        roles: [{ type: String, enum: ['admin', 'user'] }]
    }],

    activity: [AccountActivitySchema],

    stripeCustomerId: { type: String, },
    sourceToken: { type: String, nullable: true, default: null },
    invoices: { type: Array },

    facebookToken: { type: String, nullable: true, default: "" },

    isActive: { type: Boolean, default: true },
    pakStatus: { type: String, enum: ['active', 'paused', 'inactive'], default: 'active' },
    monthContactCount: { type: Number, default: 0 },

    createdAt: { type: Date, default: Date.now, immutable: true },
    updatedAt: { type: Date, default: Date.now },
    subscribedAt: { type: Date, default: Date.now }
},
{ __v: false }
); // Specify _id: false to prevent automatic generation of _id in the 'users' array

AccountSchema.pre('save', async function (next) {
    
    try {
        if (this.pak !== undefined) {
            await this.validate();
            return next()
        }
        // apply free pack to new account
        let freePack = await Pak.findOne({name: 'Free'}).populate('variations')
        this.pak = freePack.getAccountPak()

        await this.validate();
        return next()
    }
    catch(error) {
        return next(error)
    }
    
})

AccountSchema.methods.toJSON = function () {

    var obj = this.toObject();
    obj.id = obj._id

    delete obj.__v
    delete obj._id

    // remove sourceToken before sending
    delete obj.sourceToken

    return obj;
}


module.exports = mongoose.model('Account', AccountSchema)

