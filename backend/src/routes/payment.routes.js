import express from 'express';
import { createSubscription, verification, getOrderStatus } from '../controllers/payment.controller.js';
import authUser from"../middleware/user.middleware.js"

const paymentRouter = express.Router();

paymentRouter.post('/create-subscription', authUser, createSubscription);
paymentRouter.post('/verification',authUser, verification);
paymentRouter.get('/subscription/status', authUser, getOrderStatus);

export default paymentRouter;