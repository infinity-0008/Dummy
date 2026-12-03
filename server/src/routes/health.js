import { connection } from '../config/redis.js';
import express from 'express';
import mongoose from 'mongoose';

const router=express.Router();
router.get('/api/health',async(req,res)=>{await connection.ping();res.json({ok:mongoose.connection.readyState===1});});
export default router;
