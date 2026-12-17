const express = require('express');
const { registerPatient, getMe } = require('../controllers/authController');
const { verifyFirebaseToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', verifyFirebaseToken, registerPatient);
router.get('/me', verifyFirebaseToken, getMe);

module.exports = router;
