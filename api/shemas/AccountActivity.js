const mongoose = require('mongoose');

const AccountActivitySchema = mongoose.Schema(
    {
    type: { type: String, required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
},
{ _id: false },
{ __v: false })

AccountActivitySchema.methods.toJSON = function() {
    
        var obj = this.toObject();
        obj.id = obj._id
    
        delete obj.__v
        delete obj._id
        
        return obj;
}


module.exports = { schema: AccountActivitySchema }