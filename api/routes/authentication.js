const express = require('express')
const router = express.Router()
const authController = require('../controllers/authentication')

router.post('/signup', authController.signup)
router.post('/login', authController.login)
router.get('/refreshtoken', authController.refreshToken)
router.get('/checktoken', authController.checkToken)
router.post('/send-reset-password', authController.sendResetPassword)
router.post('/reset-password', authController.resetPassword)
module.exports = router