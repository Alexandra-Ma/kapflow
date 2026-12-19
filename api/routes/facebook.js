const express = require('express');
const router = express.Router();
const facebookController = require('../controllers/facebook')

router.get('/', facebookController.getFacebook)    // endpoint for challenge verification
router.post('/', facebookController.postFacebook)  // endpoint to create a new facebook contact from webhook
router.get('/lltoken', facebookController.getLLToken)  // get the long-lived token from facebook

module.exports = router