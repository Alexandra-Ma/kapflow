const express = require('express');
const router = express.Router();

// Importez vos routeurs ici
const contactsRouter        = require('./dashboard/contact');
const pakFeatureRouter      = require('./dashboard/pakFeature');
const pakVariationRouter    = require('./dashboard/pakVariation');
const accountRouter         = require('./dashboard/account');
const pakController         = require('./dashboard/pak');
const authRouter            = require('./dashboard/auth');

// Utilisez vos routeurs ici
router.use('/auth', authRouter)
router.use('/contact', contactsRouter);
router.use('/pakfeature', pakFeatureRouter);
router.use('/account', accountRouter);
router.use('/pak', pakController);
router.use('/pakvariation', pakVariationRouter);


module.exports = router;