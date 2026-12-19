const mongoose = require('mongoose');

mongoose.plugin(schema => {

    schema.post('save', function(error, doc, next){
        // handle 409 error for duplicate key
        if(error.code === 11000) {
            const message = error.message.split('index:')[1].split('_')[0].trim()
            error.message = `${message} already exists`
            error.code = 409;
            return next(error);
        }

        // handle 400 error for missing required fields
        const errors = {}
    
        for (const property in error.errors) {
            errors[property] = error.errors[property].message
        }

        const keys = Object.keys(errors);
        if (keys.length > 0) {
            error.message = 'Validation failed'
            error.errors = errors
            error.code = 400;
            return next(error);
        }
        next(error);
    });
});