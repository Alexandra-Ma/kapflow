const express = require('express');
const router = express.Router();

const kapmasterController = require('../controllers/kapmaster')

router.post('/', kapmasterController.initKapmasters)

module.exports = router