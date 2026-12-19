const express = require('express')
const router = express.Router()
const authController = require('../../controllers/authentication')

router.post('/login',               authController.dashboardLogin)
router.get('/refreshtoken',         authController.refreshToken)
router.get('/checktoken',           authController.checkToken)
module.exports = router