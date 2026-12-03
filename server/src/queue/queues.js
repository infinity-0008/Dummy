import { connection } from '../config/redis.js';
import { Queue } from 'bullmq';

let queue;
export function getQueue(){queue ||= new Queue('documents',{connection});return queue;}
