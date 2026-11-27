const crypto=require("crypto");
const sign=v=>crypto.createHmac("sha256",process.env.SESSION_SECRET).update(v).digest("hex");
function makeToken(){const exp=Date.now()+12*3600e3;return exp+"."+sign(String(exp))}
function valid(req){try{const m=/(?:^|; )dc_admin=([^;]+)/.exec(req.headers.cookie||"");if(!m)return false;const[exp,sig]=m[1].split(".");if(!exp||!sig||Number(exp)<Date.now())return false;const a=Buffer.from(sig),b=Buffer.from(sign(exp));return a.length===b.length&&crypto.timingSafeEqual(a,b)}catch(e){return false}}
module.exports={makeToken,valid};
