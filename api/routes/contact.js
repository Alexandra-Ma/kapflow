const express = require('express');
const router = express.Router()

const contactController = require('../controllers/contact')

const authMiddleware = require('../middleware/auth')
const userMiddleware = authMiddleware('user')

const pakMiddleware = require('../middleware/pak')
const contactLimitMiddleware = pakMiddleware('contact')

const resourceMiddleware = require('../middleware/resource')
const authResourceMiddleware = resourceMiddleware('contact')

router.post('/', userMiddleware, contactLimitMiddleware, contactController.create)
router.get('/', userMiddleware, authResourceMiddleware, contactController.getAll)
router.get('/:id', contactController.getOne)
router.put('/:id', userMiddleware, authResourceMiddleware, contactController.update)
router.put('/:id/increment-resource-views', contactController.incrementResourceViews)
router.delete('/:id', userMiddleware, authResourceMiddleware, contactController.delete)

router.post('/kap-contact', contactLimitMiddleware, contactController.newKapContact)

module.exports = router;