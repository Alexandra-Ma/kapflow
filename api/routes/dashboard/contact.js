const express = require('express');
const router = express.Router()

const contactController = require('../../controllers/contact')

const authMiddleware = require('../../middleware/auth')
const kapmasterMiddleware = authMiddleware('kapmaster')


router.post('/',      kapmasterMiddleware, contactController.create)
router.get('/',       kapmasterMiddleware, contactController.getAll)
router.get('/:id',    kapmasterMiddleware, contactController.getOne)
router.put('/:id',    kapmasterMiddleware, contactController.update)
router.delete('/:id', kapmasterMiddleware, contactController.delete)



module.exports = router;