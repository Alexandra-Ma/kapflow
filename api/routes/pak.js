const express = require('express');
const router = express.Router();

const pakController = require('../controllers/pak')
const authMiddleware = require('../middleware/auth')
const kapmasterMiddleware = authMiddleware('kapmaster')
const userMiddleware = authMiddleware('user')

router.post('/', kapmasterMiddleware, pakController.create)
router.put('/:id', kapmasterMiddleware, pakController.update)
router.delete('/:id', kapmasterMiddleware, pakController.delete)
router.get('/:id', userMiddleware, pakController.getOne)
router.get('/', userMiddleware, pakController.getAll)

module.exports = router