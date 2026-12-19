const express = require("express")
const router = express.Router()

const userController = require('../controllers/user')
const authMiddleware = require('../middleware/auth')
const adminMiddleware = authMiddleware('admin')
const userMiddleware = authMiddleware('user')

const resourceMiddleware = require('../middleware/resource')
const authResourceMiddleware = resourceMiddleware('user')

router.post('/', adminMiddleware, authResourceMiddleware, userController.createUser)
router.get('/', userMiddleware, authResourceMiddleware, userController.getAllUsers);
router.get('/:id', userMiddleware, authResourceMiddleware, userController.getOneUser);
router.put('/:id', adminMiddleware, authResourceMiddleware, userController.updateUser);
router.delete('/:id', adminMiddleware, authResourceMiddleware, userController.deleteUser);

module.exports = router