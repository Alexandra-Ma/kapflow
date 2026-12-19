const express = require('express');
const router = express.Router();

const kapController = require('../controllers/kap')
const authMiddleware = require('../middleware/auth')
const userMiddleware = authMiddleware('user')

const resourceMiddleware = require('../middleware/resource')
const authResourceMiddleware = resourceMiddleware('kap')

const pakMiddleware = require('../middleware/pak')
const kapLimitMiddleware = pakMiddleware('kap')

// multer for upload files
const multerConfig = require('../middleware/multer-config')
const fields = [
    { name: "logoUrl", maxCount: 1 },
    { name: "bgUrl", maxCount: 1 },
    { name: "ressourceUrl", maxCount: 1 }
]
const uploadFilesMiddleware = multerConfig(fields);

router.post('/', userMiddleware, uploadFilesMiddleware, authResourceMiddleware, kapLimitMiddleware, kapController.create)
router.put('/views/:id', kapController.incrementViews)
router.put('/:id', userMiddleware, uploadFilesMiddleware, authResourceMiddleware, kapController.update)
router.delete('/:id', userMiddleware, authResourceMiddleware, kapController.delete)
router.get('/:id', kapController.getOne)
router.get('/', userMiddleware, authResourceMiddleware, kapController.getAll)

module.exports = router
