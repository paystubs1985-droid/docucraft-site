const{valid}=require("./_auth");const KEY="docucraft-config.json";
const clean=v=>typeof v==="string"?v.replace(/[<>]/g,"").slice(0,2000):Array.isArray(v)?v.slice(0,300).map(clean):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).slice(0,300).map(([k,x])=>[k.replace(/[<>]/g,""),clean(x)])):v;
const handler=async(req,res)=>{
 res.setHeader("Cache-Control","no-store");
 try{
  if(req.method==="GET"){
   if(req.query&&req.query.me)return res.json({admin:valid(req)});
   const{list}=require("@vercel/blob");const{blobs}=await list({prefix:KEY});
   if(!blobs.length)return res.json({});
   const r=await fetch(blobs[0].url+"?t="+Date.now());return res.json(await r.json());
  }
  if(req.method==="POST"){
   if(!valid(req))return res.status(401).json({error:"Please log in again."});
   const b=req.body||{};if(!b.cfg||typeof b.cfg!=="object")return res.status(400).json({error:"Invalid settings."});
   const data=JSON.stringify({cfg:clean(b.cfg),D:clean(b.D||{})});
   if(data.length>200000)return res.status(413).json({error:"Settings too large."});
   const{put}=require("@vercel/blob");
   await put(KEY,data,{access:"public",addRandomSuffix:false,allowOverwrite:true,contentType:"application/json"});
   return res.json({ok:true});
  }
  res.status(405).end();
 }catch(e){res.status(500).json({error:"Server error. Check that Blob storage is connected."})}
};
module.exports=handler;module.exports.clean=clean;
