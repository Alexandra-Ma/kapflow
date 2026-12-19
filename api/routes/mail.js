const express = require('express');
const router = express.Router();

const mailController = require('../controllers/mail')

//router.post('/', mailController.sendMail)
router.post('/mail-template', mailController.sendMailWithTemplate)

module.exports = router