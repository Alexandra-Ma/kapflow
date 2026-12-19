const express = require('express');
const router = express.Router()

const accountController = require('../../controllers/account')

const authMiddleware = require('../../middleware/auth')
const kapmasterMiddleware = authMiddleware('kapmaster')


router.post('/',      kapmasterMiddleware, accountController.create)
router.get('/',       kapmasterMiddleware, accountController.getAll)
router.get('/:id',    kapmasterMiddleware, accountController.getOne)
router.put('/:id',    kapmasterMiddleware, accountController.update)
router.delete('/:id', kapmasterMiddleware, accountController.delete)



module.exports = router;