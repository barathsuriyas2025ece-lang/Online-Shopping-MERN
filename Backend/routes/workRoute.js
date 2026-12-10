const express = require('express');
const { getWork, getWorkById, postWork, putWork, deleteWork } = require('../controllers/workController');
const { authenticate, authorizeAdmin } = require('../middleware/auth');

const workRouter = express.Router();

workRouter.get('/',getWork);
workRouter.get('/:id',getWorkById);
workRouter.post('/', authenticate, authorizeAdmin, postWork);
workRouter.put('/:id', authenticate, authorizeAdmin, putWork);
workRouter.delete('/:id', authenticate, authorizeAdmin, deleteWork);

module.exports = workRouter;