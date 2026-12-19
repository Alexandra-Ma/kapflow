const express = require("express")
const router = express.Router()

const accountController = require('../controllers/account')
const authMiddleware = require('../middleware/auth')
const userMiddleware = authMiddleware('user')
const adminMiddleware = authMiddleware('admin')
const kapmasterMiddleware = authMiddleware('kapmaster')
const resourceMiddleware = require('../middleware/resource')
const authResourceMiddleware = resourceMiddleware('account')

router.post('/', kapmasterMiddleware, authResourceMiddleware, accountController.create)
router.get('/', userMiddleware, authResourceMiddleware, accountController.getAll);
router.get('/check-limit/kap/:id', accountController.checkAccountLimitByKapId)
router.get('/:id', userMiddleware, authResourceMiddleware, accountController.getOne);
router.put('/:id', adminMiddleware, authResourceMiddleware, accountController.update);
router.delete('/:id', adminMiddleware, authResourceMiddleware, accountController.delete);



module.exports = router