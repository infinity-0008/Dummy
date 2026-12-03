import { Audit } from '../models/AuditLog.js';
import { Worker } from 'bullmq';

export async function audit(user,action,entityId,details={},session) {
  await Audit.create([{actorId:String(user?._id || 'worker'),actorName:user?.name || 'Worker',action,entityId:String(entityId),details}],session?{session}:{});
}
