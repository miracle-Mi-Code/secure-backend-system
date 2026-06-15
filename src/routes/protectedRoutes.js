const express = require('express');
const router = express.Router();
const { requireAuth, restrictToAdmin } = require('../middleware/auth');

router.get('/dashboard', requireAuth, (req, res) => {
  res.status(200).json({ sensitiveData: 'Target core resource payload.' });
});

router.delete('/purge-system', requireAuth, restrictToAdmin, (req, res) => {
  res.status(200).json({ status: 'Operational complete.' });
});

module.exports = router;