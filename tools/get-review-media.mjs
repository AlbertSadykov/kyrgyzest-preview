import { readFileSync,writeFileSync,mkdirSync,existsSync } from "node:fs";
import {createHash} from "node:crypto";
import {execFile} from "node:child_process";
import {promisify} from "node:util";
const download=promisify(execFile);
const batch=JSON.parse(readFileSync(process.argv[2] || "reviews-working.json","utf8"));
if(batch.company!=="Kyrgyzest Tours" || !Array.isArray(batch.reviews)) throw Error("Invalid export");
const dir="public/assets/review-photos";
mkdirSync(dir,{recursive:true});
const jobs=[];
for(const row of batch.reviews){
 const links=new Set();
 for(const [cls,raw] of row.media||[]){
  const avatar=cls==="NBa7we";
  if(!avatar&&cls!=="Tya61d")continue;
  const src=raw.replace(/^url\(["']?/,"").replace(/["']?\)$/,"");
  if(!/^https:\/\/lh[0-9]+\.googleusercontent\.com\/[\w./=+-]+$/.test(src))continue;
  const url=src.replace(/=[^/]*$/,avatar?"=s96-c":"=w1000-h1000-k-no");
  if(links.has(url))continue;
  links.add(url);
  const hash=createHash("sha256").update(url).digest("hex").slice(0,24);
  jobs.push(async()=>{
    let name=hash+(existsSync(dir+"/"+hash+".png")?".png":".jpg");
    if(!existsSync(dir+"/"+name)){
      const {stdout}=await download(process.platform==="win32"?"curl.exe":"curl",["--max-time","20","--retry","1","-fsS",url],{encoding:"buffer",maxBuffer:8000000});
      if(stdout.subarray(0,8).toString("hex")==="89504e470d0a1a0a")name=hash+".png";
      else if(stdout[0]!==255||stdout[1]!==216)throw Error("Unexpected image format");
      writeFileSync(dir+"/"+name,stdout);
    }
    if(avatar)row.avatar=name;
    else (row.photos??=[]).push(name);
  })
 }
 delete row.media;
}
console.log("Images",jobs.length);
await Promise.all(Array.from({length:5},async()=>{while(jobs.length){try{await jobs.shift()()}catch(e){console.log(e.message.split("\n").at(-1).slice(0,90))}}}));
console.log("Reviews",batch.reviews.length,"avatars",batch.reviews.filter(x=>x.avatar).length,"photos",batch.reviews.flatMap(x=>x.photos||[]).length);
writeFileSync("reviews-import.json",JSON.stringify(batch,null,2));
