const express = require('express');
const router = express.Router()

const pakController = require('../../controllers/pak')

const authMiddleware = require('../../middleware/auth')
const kapmasterMiddleware = authMiddleware('kapmaster')


router.post('/',      kapmasterMiddleware, pakController.create)
router.get('/',       kapmasterMiddleware, pakController.getAll)
router.get('/:id',    kapmasterMiddleware, pakController.getOne)
router.put('/:id',    kapmasterMiddleware, pakController.update)
router.delete('/:id', kapmasterMiddleware, pakController.delete)



module.exports = router;