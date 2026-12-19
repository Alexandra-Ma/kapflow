require('dotenv').config();

const config = {
    contacts_steps: [10, 25, 50, 100, 200, 500],
    stripe: {
        tax_percent: 20,
        tax_rate: process.env.STRIPE_TAX_RATE_ID
    },
    images: {
        size_limit: {
            small: 1000000,
            medium: 2000000,
            large: 3000000
        }
    },
    facebook: {
        app_id: process.env.FACEBOOK_APP_ID,
        app_secret: process.env.FACEBOOK_APP_SECRET
    },
}

module.exports = config
