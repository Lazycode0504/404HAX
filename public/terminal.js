(function(){
var VALID=["/","/archive","/status","/about"];
var path=location.pathname+location.search;
var $=function(i){return document.getElementById(i)};
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
function esc(s){var d=document.createElement("span");d.textContent=s;return d.innerHTML}
function beep(){try{var c=new (window.AudioContext||window.webkitAudioContext)();var o=c.createOscillator();o.frequency.value=440;o.connect(c.destination);o.start();setTimeout(function(){o.stop()},80)}catch(e){}}
var sfx=false;
// ---- fuzzy match (simple Levenshtein) ----
function lev(a,b){var m=[],i,j;for(i=0;i<=a.length;i++){m[i]=[i]}for(j=0;j<=b.length;j++){m[0][j]=j}
for(i=1;i<=a.length;i++)for(j=1;j<=b.length;j++)m[i][j]=Math.min(m[i-1][j]+1,m[i][j-1]+1,m[i-1][j-1]+(a[i-1]==b[j-1]?0:1));return m[a.length][b.length]}
function fuzzy(p){var best=null,bd=99;VALID.slice(1).forEach(function(v){var d=lev(p.toLowerCase(),v);if(d<bd){bd=d;best=v}});return bd<=2?best:null}
// ---- entries ----
var secret=false;
var E=[
{k:"DIR",n:"HOME (/)",cmd:"CD HOME",go:"/"},
{k:"DIR",n:"ARCHIVE (/archive)",cmd:"CD ARCHIVE",go:"/archive"},
{k:"DIR",n:"STATUS (/status)",cmd:"CD STATUS",go:"/status"},
{k:"DIR",n:"ABOUT (/about)",cmd:"CD ABOUT",go:"/about"},
{k:"EXE",n:"REPAIR.EXE",cmd:"RUN REPAIR",view:"repair"},
{k:"LOG",n:"GUESTBOOK.LOG",cmd:"OPEN GUESTBOOK",view:"guest"},
{k:"TXT",n:"RECOVERY_LOG.TXT",cmd:"OPEN LOG",view:"log"},
{k:"SYS",n:"SECTOR_00.SYS",cmd:"OPEN SECTOR_00",view:"secret",hidden:true}
];
var VIEWS={
repair:["REPAIR.EXE","<p>Sector runner game goes here (Member 2).</p><p class='dim'>Press CLOSE to return.</p>"],
guest:["GUESTBOOK.LOG","<p>Guestbook panel goes here (Member 2).</p>"],
log:["RECOVERY_LOG.TXT",""],
secret:["SECTOR_00.SYS","<p class='ok'>You found the hidden sector. Nice work, explorer.</p>"]};
function logText(){return "<pre class='f'>SYSTEM DUMP 0x404\nREQUESTED : "+esc(path)+"\nSTATUS    : SECTOR NOT FOUND\nINODE     : MISSING\nDISK      : A:\\RECOVERY\nLAST GOOD : /\nACTION    : NONE TAKEN\nTIP       : type CD HOME or press HOME / ESCAPE\n</pre><p><a class='back' href='/'>[ HOME / ESCAPE ]</a></p>"}
var opener=null;
function openView(v){opener=document.activeElement;var d=VIEWS[v];$("mt").textContent=d[0];$("mb").innerHTML=v==="log"?logText():d[1];$("modal").hidden=false;$("mx").focus()}
function closeView(){$("modal").hidden=true;if(opener)opener.focus()}
$("mx").onclick=closeView;
document.addEventListener("keydown",function(e){if(e.key==="Escape"&&!$("modal").hidden)closeView();
if(e.key==="Tab"&&!$("modal").hidden){var f=$("modal").querySelectorAll("a,button");if(!f.length)return;var a=f[0],b=f[f.length-1];
if(e.shiftKey&&document.activeElement===a){e.preventDefault();b.focus()}else if(!e.shiftKey&&document.activeElement===b){e.preventDefault();a.focus()}}});
// ---- directory render ----
var rows=[],cur=0;
function renderDir(){var h="";rows=E.filter(function(e){return !e.hidden||secret});
$("dir").innerHTML="";rows.forEach(function(e,i){var el=document.createElement(e.go?"a":"button");el.className="row"+(i===cur?" hi":"");el.setAttribute("role","option");
if(e.go)el.href=e.go;el.innerHTML=(i===cur?"&gt; ":"&nbsp; ")+"["+e.k+"] "+e.n;
el.onclick=function(ev){if(!e.go){ev.preventDefault();openView(e.view)}};el.onfocus=function(){cur=i;mark()};
$("dir").appendChild(el)})}
function mark(){var r=$("dir").children;for(var i=0;i<r.length;i++){r[i].classList.toggle("hi",i===cur);r[i].innerHTML=(i===cur?"&gt; ":"&nbsp; ")+r[i].innerHTML.replace(/^(&gt;|&nbsp;)\s?/,"")}}
$("dir").addEventListener("keydown",function(e){var n=$("dir").children.length;
if(e.key==="ArrowDown"){e.preventDefault();cur=(cur+1)%n;$("dir").children[cur].focus()}
if(e.key==="ArrowUp"){e.preventDefault();cur=(cur-1+n)%n;$("dir").children[cur].focus()}});
function reveal(){if(secret)return;secret=true;renderDir()}
// ---- LED: 5 clicks ----
var clicks=0,t0=0;$("led").onclick=function(){var n=Date.now();if(n-t0>3000)clicks=0;t0=n;clicks++;if(clicks>=5){clicks=0;reveal();openView("secret")}};
// ---- output + parser ----
function say(l){var p=document.createElement("p");p.textContent=l;$("out").appendChild(p);while($("out").children.length>50)$("out").removeChild($("out").firstChild);$("out").scrollTop=1e9}
var hist=[],hi=0;
function run(raw){var s=raw.trim().replace(/\s+/g," ");if(!s)return;hist.push(s);hi=hist.length;say("A:\\RECOVERY> "+s);
var u=s.toUpperCase(),w=u.split(" "),c=w[0],a=w[1];
function bad(m){say(m);beep()}
if(c==="HELP")say("HELP DIR DIR /A OPEN <GUESTBOOK|LOG> CD <HOME|ARCHIVE|STATUS|ABOUT> RUN REPAIR CLEAR RECOVER LANG <EN|HI|ES>");
else if(c==="DIR"){if(a==="/A")reveal();E.forEach(function(e){if(!e.hidden||secret)say("["+e.k+"] "+e.n)})}
else if(c==="CD"){var m=E.filter(function(e){return e.go&&e.cmd==="CD "+a})[0];if(m){say("Moving to "+m.go+" ...");location.href=m.go}else bad("Usage: CD HOME | ARCHIVE | STATUS | ABOUT")}
else if(c==="RUN"){if(a==="REPAIR")openView("repair");else bad("Usage: RUN REPAIR")}
else if(c==="OPEN"){if(a==="GUESTBOOK")openView("guest");else if(a==="LOG")openView("log");else if(a==="SECTOR_00"&&secret)openView("secret");else bad(a==="SECTOR_00"?"File not found.":"Usage: OPEN GUESTBOOK | LOG")}
else if(c==="CLEAR")$("out").innerHTML="";
else if(c==="RECOVER"){say("Recovering... returning to A:\\ (home)");setTimeout(function(){location.href="/"},1000)}
else if(c==="LANG"){if(["EN","HI","ES"].indexOf(a)>-1)say("Language set to "+a+" (translations: Member 3)");else bad("Usage: LANG EN | HI | ES")}
else bad("Unknown command. Click any file above or type HELP.")}
$("form").onsubmit=function(e){e.preventDefault();run($("cmd").value);$("cmd").value=""};
$("cmd").addEventListener("keydown",function(e){if(e.key==="ArrowUp"&&hist.length){hi=Math.max(0,hi-1);this.value=hist[hi]}if(e.key==="ArrowDown"&&hist.length){hi=Math.min(hist.length,hi+1);this.value=hist[hi]||""}});
// ---- boot ----
var fz=fuzzy(location.pathname);
var lines=["MOUNTING A:\\... <span class='ok'>OK</span>","SEEKING: "+esc(path),"<b>ERR 404: BAD SECTOR / INODE MISSING</b>"];
function done(){$("dirwin").hidden=false;renderDir();if(fz){$("fz").hidden=false;$("fz").innerHTML="Did you mean <a href='"+fz+"'>"+fz+"</a> ?"}}
if(reduce){$("boot").innerHTML=lines.map(function(l){return "<p>"+l+"</p>"}).join("");done()}
else{var i=0;(function step(){if(i<lines.length){var p=document.createElement("p");p.innerHTML=lines[i++];$("boot").appendChild(p);setTimeout(step,260)}else done()})()}
function net(){$("net").textContent=navigator.onLine?"[NET]":"[OFFLINE]"}net();addEventListener("online",net);addEventListener("offline",net);
})();
