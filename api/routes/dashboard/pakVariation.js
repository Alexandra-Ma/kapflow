const express = require('express');
const router = express.Router()

const pakVariationController = require('../../controllers/pakVariation')


const authMiddleware = require('../../middleware/auth')
const kapmasterMiddleware = authMiddleware('kapmaster')


router.post('/',      kapmasterMiddleware, pakVariationController.create)
router.get('/',       kapmasterMiddleware, pakVariationController.getAll)
router.get('/:id',    kapmasterMiddleware, pakVariationController.getOne)
router.put('/:id',    kapmasterMiddleware, pakVariationController.update)
router.delete('/:id', kapmasterMiddleware, pakVariationController.delete)



module.exports = router;