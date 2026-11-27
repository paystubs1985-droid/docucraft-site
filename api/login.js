const crypto=require("crypto");const{makeToken}=require("./_auth");
const tries={};const h=s=>crypto.createHash("sha256").update(s).digest();
module.exports=(req,res)=>{
 if(req.method==="DELETE"){res.setHeader("Set-Cookie","dc_admin=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0");return res.json({ok:true})}
 if(req.method!=="POST")return res.status(405).end();
 const real=process.env.ADMIN_PASSWORD||"";
 if(!real||!process.env.SESSION_SECRET||process.env.SESSION_SECRET.length<24)return res.status(500).json({error:"Admin is not configured. Set ADMIN_PASSWORD and SESSION_SECRET."});
 const ip=String(req.headers["x-forwarded-for"]||"x").split(",")[0];
 const t=tries[ip]=(tries[ip]||[]).filter(x=>Date.now()-x<9e5);
 if(t.length>=5)return res.status(429).json({error:"Too many attempts. Try again in 15 minutes."});
 const pw=String((req.body||{}).password||"");
 if(!crypto.timingSafeEqual(h(pw),h(real))){t.push(Date.now());return res.status(401).json({error:"Wrong password."})}
 res.setHeader("Set-Cookie",`dc_admin=${makeToken()}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=43200`);
 res.json({ok:true});
};
