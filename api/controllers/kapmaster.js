const { initKapmasters: createKapmasters } = require('../services/user')

exports.initKapmasters = async (req,res,next) => {
        
    try {
        const kapmasters = await createKapmasters()
        res.json({ message: "kapmasters initialized", kapmasters });
    } catch (error) {
        const code = error?.code || 500;
        const message = error?.message || "Erreur lors de l'initialisation des kapmasters";
        res.status(code).json({ message });
    }


}