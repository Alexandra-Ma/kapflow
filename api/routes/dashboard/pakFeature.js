const express = require('express');
const router = express.Router()

const pakFeatureController = require('../../controllers/pakFeature')

const authMiddleware = require('../../middleware/auth')
const kapmasterMiddleware = authMiddleware('kapmaster')


router.post('/',      kapmasterMiddleware, pakFeatureController.create)
router.get('/',       kapmasterMiddleware, pakFeatureController.getAll)
router.get('/:id',    kapmasterMiddleware, pakFeatureController.getOne)
router.put('/:id',    kapmasterMiddleware, pakFeatureController.update)
router.delete('/:id', kapmasterMiddleware, pakFeatureController.delete)



module.exports = router;