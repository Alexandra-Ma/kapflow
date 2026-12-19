

exports.test = async () => {
    const User = require("../models/User")

    const isUserInDb = await User.findOne();
    console.log("isUserInDb", isUserInDb);
}

exports.initKapmasters = async () => {
    const User = require("../models/User")
    const kapmasters = [ 
        {
            email: "louis@alyfe.co",
            firstname: "Louis",
            lastname: "F",
        },
        {
            email: "florent@alyfe.co",
            firstname: "Florent",
            lastname: "C"
        },
        {
            email: "cedric@alyfe.co",
            firstname: "Cédric",
            lastname: "L"
        },
        {
            email: "alexandra@alyfe.co",
            firstname: "Alexandra",
            lastname: "M"
        }
    ]

    try {       
        const kapmasterUsers = [];
        
        for (const kapmaster of kapmasters) {

            const isUserInDb = await User.findOne({ email: kapmaster.email });
            if (isUserInDb) {
                try {
                    isUserInDb.roles = ['kapmaster','admin','user'];
                    await isUserInDb.save();
                    continue;
                }
                catch(err) {
                    continue
                }
                
            }
    
            const kapmasterPassword = process.env.KAPMASTER_PASSWORD;
            if (!kapmasterPassword) throw { code: 500, message: "KAPMASTER_PASSWORD manquant dans l'environnement" };

            const user = new User({
                ...kapmaster,
                phone:"+33603011118",
                roles: ['kapmaster','admin','user'],
                password: kapmasterPassword
            });
    
            const savedUser = await user.save();
            if (!savedUser) throw { code: 500, message: "Erreur lors de la sauvegarde de l'utilisateur" };
            kapmasterUsers.push(savedUser);
        }
        return kapmasterUsers;
    } catch (error) {
        throw error 
    }
}