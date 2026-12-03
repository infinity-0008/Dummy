import { audit } from '../services/auditService.js';
import { canRead } from '../services/accessFilter.js';
import { filterFor } from '../services/accessFilter.js';
import { normalizeDate } from '../pipeline/dates.js';
import { csvCell } from '../utils/csv.js';
import { fail } from '../utils/errors.js';
import { id } from '../utils/errors.js';
import { Document } from '../models/Document.js';
import { Version } from '../models/Version.js';


export async function searchDocuments(req,res){
  const query=String(req.query.q||'').trim().slice(0,200);const exact=normalizeDate(query);
  const month=/^(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{4})$/i.exec(query);
  const monthPrefix=month?month[2]+'-'+String(new Date(Date.parse(month[1]+' 1, 2000')).getMonth()+1).padStart(2,'0'):null;
  const filter=filterFor(req.user);if(req.query.category)filter.$and=[{category:String(req.query.category)}];
  const results=[];
  for await(const doc of Document.find(filter).cursor()){
    const v=doc.currentVersionId&&await Version.findById(doc.currentVersionId);if(!v)continue;
    const hay=[doc.title,v.filename,JSON.stringify(doc.metadata||{}),v.text].join('\n');
    const term=exact||monthPrefix||query;const at=hay.toLowerCase().indexOf(term.toLowerCase());
    if(term&&at<0)continue;
    if(req.query.from||req.query.to){const dates=JSON.stringify(doc.metadata).match(/\d{4}-\d{2}-\d{2}/g)||[];if(!dates.some(d=>(!req.query.from||d>=req.query.from)&&(!req.query.to||d<=req.query.to)))continue;}
    const current=await Document.findById(doc._id);
    if(!canRead(req.user,current)||String(current.currentVersionId)!==String(v._id))continue;
    results.push({id:doc._id,title:doc.title,category:doc.category,versionId:v._id,snippet:hay.slice(Math.max(0,at-50),Math.max(0,at-50)+220),match:term});if(results.length===200)break;
  }
  if(req.query.format==='csv'){if(!['Admin','Staff','Faculty'].includes(req.user.role))throw fail(403,'Export not allowed');await audit(req.user,'EXPORT','search',{count:results.length});res.type('text/csv').attachment('documents.csv').send(['id,title,category',...results.map(r=>[r.id,r.title,r.category].map(csvCell).join(','))].join('\r\n'));}
  else res.json({results,limit:200});
}
