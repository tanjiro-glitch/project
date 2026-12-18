const express = require('express');
const router = express.Router();
const groupBuyController = require('../controllers/groupBuyController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', groupBuyController.getGroupPools);
router.post('/', authMiddleware, groupBuyController.createGroupPool);
router.post('/:id/join', authMiddleware, groupBuyController.joinGroupPool);

module.exports = router;
