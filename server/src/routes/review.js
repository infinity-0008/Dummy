import { categories } from '../config/categories.js';
import { audit } from '../services/auditService.js';
import { fail } from '../utils/errors.js';
import { id } from '../utils/errors.js';
import { getDoc } from '../services/documentService.js';
import { Document } from '../models/Document.js';
import { Version } from '../models/Version.js';
import express from 'express';

const router=express.Router();
router.post('/api/documents/:id/approve/:versionId',async(req,res)=>{
  const doc=await getDoc(req,true);const v=await Version.findOne({_id:id(req.params.versionId),documentId:doc._id,state:{$in:['ready','needs_review']}});
  if(!v)throw fail(409,'Version is not ready');
  if(categories.find(c=>c.id===doc.category)?.studentVisible&&!doc.studentIds.length)throw fail(400,'Assign verified student ownership');
  const updated=await Document.findOneAndUpdate({_id:doc._id,revision:doc.revision},{$set:{currentVersionId:v._id,verified:true,status:'published'},$inc:{revision:1}},{new:true});
  if(!updated)throw fail(409,'Document changed');
  await audit(req.user,'VERSION_ACTIVATED',doc._id,{old:doc.currentVersionId,new:v._id});res.json(updated);
});
export default router;
