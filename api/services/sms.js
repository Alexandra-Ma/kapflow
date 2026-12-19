const { query } = require("express")
const https = require('node:https')


exports.sendSpotHitSms = async ( smsParams, limitOne = true) => {
    
    if(process.env.DISABLE_SMS === "true") return true
    
    const destinataires = smsParams?.destinataires || null
    const message = smsParams?.message || null
    const expediteur = smsParams?.expediteur || '38150'
    const date = smsParams?.date || null
    
    // check missing required params
    if(!destinataires) throw({message: "destinataires is required", code:400})
    if(!message) throw({message: "message is required", code:400})
    if(!expediteur) throw({message: "expediteur is required", code:400})

    // check length for expediteur & message
    if(expediteur.length > 11) throw({message: "expediteur exceed the max length (11)", code:400})
    if(limitOne && message.length > 160) throw({message: "message exceed the max length (160 characters)", code:400})

    // construct sms data

    try {
        const data = {
            'key': process.env.SPOT_HIT_API_KEY,
            'destinataires': process.env.NODE_ENV === "dev" ? process.env.DEFAULT_TEL : destinataires,
            'message': message,
            'expediteur': expediteur,
            'date': '',
        };

        const queryString = Object.keys(data).map(key => `${key}=${encodeURIComponent(data[key])}`).join('&');

        const url = `https://www.spot-hit.fr/api/envoyer/sms?${queryString}`;

        https
        .get(url, (res) => {
            let responseData = '';

            res.on('data', (chunk) => responseData += chunk);

            res.on('end', () => {
                const responseArray = JSON.parse(responseData);
                if (responseArray.resultat)  console.info('Message envoyé avec succès ! Identifiant unique : ' + responseArray.id);
                else  console.error('Erreur(s) : ' + responseArray.erreurs)
            });
        })
        .on('error', (error) => console.error('Erreur de requête : ' + error.message));


    }
    catch(error) {
        throw error
    }
    
}


