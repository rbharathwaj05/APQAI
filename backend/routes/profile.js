/**
 * Profile Routes — /api/profile
 */

const router = require('express').Router();
const { verifyToken } = require('../middleware/auth');
const { getProfile, updateProfile } = require('../controllers/profileController');

router.get('/', verifyToken, getProfile);
router.put('/', verifyToken, updateProfile);

module.exports = router;
