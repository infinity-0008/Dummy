import { localImage } from '../pipeline/ocr.js';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import os from 'node:os';

const exec=promisify(execFile);
export async function read(file,mime){
  if(mime==='application/pdf'){
    const dir=await fs.mkdtemp(path.join(os.tmpdir(),'hub-'));
    try {
      const data=await pdfParse(await fs.readFile(file));if(data.numpages>50)throw new Error('PDF exceeds 50-page limit');
      // Render all pages so mixed text/scanned PDFs retain scanned-page content.
      await exec('pdftoppm',['-png','-scale-to','2000',file,path.join(dir,'page')],{timeout:180000});
      const names=(await fs.readdir(dir)).filter(n=>n.endsWith('.png')).sort((a,b)=>a.localeCompare(b,undefined,{numeric:true}));
      const pages=[];for(const name of names)pages.push(await localImage(await fs.readFile(path.join(dir,name))));
      return pages.join('\n\n')+'\n'+data.text;
    } finally {await fs.rm(dir,{recursive:true,force:true});}
  }
  const meta=await sharp(file).metadata();if((meta.pages||1)>50)throw new Error('Image exceeds 50-page limit');
  const pages=[];for(let i=0;i<(meta.pages||1);i++)pages.push(await localImage(await sharp(file,{page:i}).png().toBuffer()));return pages.join('\n\n');
}
