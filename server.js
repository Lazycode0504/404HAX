// Zero-dependency server: valid pages -> 200, anything else -> REAL HTTP 404.
const http=require("http"),fs=require("fs"),path=require("path");
const PUB=path.join(__dirname,"public"),PORT=process.env.PORT||3000;
const T={".html":"text/html; charset=utf-8",".css":"text/css",".js":"text/javascript",".svg":"image/svg+xml",".png":"image/png",".ico":"image/x-icon"};
const PAGES={"/":"index.html","/archive":"archive.html","/status":"status.html","/about":"about.html"};
function send(res,code,file){fs.readFile(path.join(PUB,file),(e,d)=>{if(e){res.writeHead(500);return res.end("error")}
res.writeHead(code,{"Content-Type":T[path.extname(file)]||"application/octet-stream"});res.end(d)})}
http.createServer((req,res)=>{
  let p;try{p=decodeURIComponent(new URL(req.url,"http://x").pathname)}catch{return send(res,404,"404.html")}
  if(p.length>1)p=p.replace(/\/+$/,"");
  if(PAGES[p])return send(res,200,PAGES[p]);
  const f=path.normalize(path.join(PUB,p));
  const assets=["/style.css","/terminal.js","/icon.svg"];
  if(assets.includes(p))return send(res,200,p.slice(1));
  send(res,404,"404.html");
}).listen(PORT,()=>console.log("Insert Disk 404 running on http://localhost:"+PORT));
