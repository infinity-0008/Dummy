import { canRead } from '../services/accessFilter.js';
import { fail } from '../utils/errors.js';
import { id } from '../utils/errors.js';
import { Document } from '../models/Document.js';
import { Version } from '../models/Version.js';
import express from 'express';

const router=express.Router();
router.get('/api/jobs/:id',async(req,res)=>{
  const version=await Version.findById(id(req.params.id));
  const doc=version&&await Document.findById(version.documentId);
  if(!doc||doc.status==='deleted'||(!canRead(req.user,doc)&&String(version.requestedBy)!==String(req.user._id))) throw fail(404,'Job not found');
  res.json({id:version._id,state:version.state,error:version.error});
});
export default router;
