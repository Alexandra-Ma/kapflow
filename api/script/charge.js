#!/usr/bin/env node

const stripeService = require('../services/stripe')
const mailService = require('../services/mail')

const { db } = require('../app');


const chargeAllAccounts = async () => {
    
    const args= process.argv.slice(2);
    let date = args[0] || null;   
    
    if(date) {
        const dateRegex = /^(0[1-9]|[1-2][0-9]|3[0-1])-(0[1-9]|1[0-2])-\d{4}$/;
        const isDate = dateRegex.test(date);
    }
    
    try {
        await stripeService.chargeAllAccounts(date)
        db.close();
    }
    catch(error) {
        console.error("error charge.js", error)
        // send mail to admin
        await mailService.sendMailWithTemplate(process.env.DEFAULT_MAIL, { message: "Le processus de facturation automatique n'a pas pu se lancer" }, "to-admin", "WARNING - facturation automatique")
    }

    console.info("process finished")
    

}
chargeAllAccounts()



return





