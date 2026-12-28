// Match state and rules. Used by the server and by the browser demo, so both score the same way.
export const KITS=[["Maroon","#7A1230","#FFE9C9"],["Royal blue","#1546B0","#FFFFFF"],["Bottle green","#0B5A3C","#FFFFFF"],["Turmeric","#F2A900","#1B1440"],["Sky","#7CC4EE","#0A2342"],["Red","#C22A1F","#FFFFFF"],["White","#EEF1F4","#14213D"],["Navy","#14213D","#FFFFFF"]];
const P=s=>s.split(",").map(x=>{const m=x.trim().match(/^(\d{1,3})\s+(.+)$/);return m?{n:m[1],name:m[2]}:{n:"",name:x.trim()}}).filter(p=>p.name);
export const fresh=()=>({sport:"football",event:"Sample Cup",sponsor:{name:"Your sponsor",logo:""},overs:10,
 teams:[{name:"Yamuna FC",kit:0,players:P("9 Kabir,10 Arjun,7 Sahil,4 Imran,1 Dev")},{name:"Aravalli United",kit:3,players:P("11 Rohan,8 Aman,5 Vikram,3 Joel,1 Nikhil")}],
 fb:{goals:[],clock:{run:false,acc:0,at:0},period:"First half"},
 cr:{bat:0,first:0,inn:1,s:[{r:0,w:0,b:0},{r:0,w:0,b:0}]},pt:[0,0],card:null});
const str=(v,n=40)=>String(v??"").replace(/[\u0000-\u001f]/g," ").slice(0,n), int=(v,a,b)=>Math.min(b,Math.max(a,Math.round(+v)||0));
export const secs=(c,now)=>Math.max(0,Math.floor((c.acc+(c.run?now-c.at:0))/1000));
export const score=(s,t)=>s.fb.goals.filter(g=>g.t===t).length;
export const over=b=>`${Math.floor(b/6)}.${b%6}`;
export function reduce(s,a,now){ s=structuredClone(s); const t=a.t===1?1:0, c=s.cr, I=c.s[c.bat], pl=i=>s.teams[t].players[i]||null;
 const show=(title,team,p,ms)=>{s.card={title,team,p:p||null,until:ms?now+ms:0,id:now}};
 const live=()=>I.w<10&&I.b<s.overs*6&&!(c.inn===2&&I.r>c.s[1-c.bat].r);
 switch(a.do){
 case"goal":{const p=pl(a.p);s.fb.goals.push({t,name:p?p.name:"",min:Math.floor(secs(s.fb.clock,now)/60)+1});show(a.own?"Own goal":"Goal",t,p,9000);break}
 case"point":s.pt[t]=Math.max(0,s.pt[t]+int(a.n,-1,5));break;
 case"named":show(str(a.title,34)||"Winner",0,{n:str(a.n,5),name:str(a.name,28)},0);break;
 case"clock":{const k=s.fb.clock;if(k.run){k.acc+=now-k.at;k.run=false}else{k.at=now;k.run=true}break}
 case"setclock":s.fb.clock={run:s.fb.clock.run,acc:int(a.min,0,600)*60000,at:now};break;
 case"period":s.fb.period=str(a.v,20);if(a.stop&&s.fb.clock.run){s.fb.clock.acc+=now-s.fb.clock.at;s.fb.clock.run=false}break;
 case"run":if(!live())break;{const n=int(a.n,0,6);I.r+=n;I.b++;if(n===4)show("Four",c.bat,null,4000);if(n===6)show("Six",c.bat,null,5000)}break;
 case"extra":if(live())I.r+=int(a.n,1,7);break;
 case"wicket":if(live()){I.w++;I.b++;show("Wicket",1-c.bat,null,5000)}break;
 case"fix":I.r=int(a.r,0,999);I.w=int(a.w,0,10);I.b=int(a.o,0,s.overs)*6+int(a.b,0,5);break;
 case"innings":if(c.inn===1){c.first=c.bat;c.bat=1-c.bat;c.inn=2}break;
 case"batfirst":if(c.inn===1&&!c.s[0].b&&!c.s[1].b)c.bat=t;break;
 case"card":show(str(a.title,28)||"Player",t,pl(a.p),0);break;
 case"hide":s.card=null;break;
 case"setup":if(["football","cricket","points","race"].includes(a.sport))s.sport=a.sport;if("event"in a)s.event=str(a.event,48);if("overs"in a)s.overs=int(a.overs,1,50);if("sponsor"in a)s.sponsor.name=str(a.sponsor,40);
  if("logo"in a)s.sponsor.logo=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(a.logo)&&a.logo.length<300000?a.logo:"";
  (a.teams||[]).slice(0,2).forEach((x,i)=>{const T=s.teams[i];if("name"in x)T.name=str(x.name,28)||`Team ${i+1}`;if("kit"in x)T.kit=int(x.kit,0,KITS.length-1);if("players"in x)T.players=P(str(x.players,600)).slice(0,25)});break;
 case"new":{const f=fresh();s.fb=f.fb;s.cr=f.cr;s.pt=f.pt;s.card=null;break}
 default:return null}
 return s}
export const clockText=(q,long)=>long||q>=6000?`${Math.floor(q/3600)}:${String(Math.floor(q/60)%60).padStart(2,"0")}:${String(q%60).padStart(2,"0")}`:`${Math.floor(q/60)}:${String(q%60).padStart(2,"0")}`;
export function line(s){ if(s.sport==="race")return"";if(s.sport==="points")return`${s.teams[0].name} ${s.pt[0]}, ${s.teams[1].name} ${s.pt[1]}`; if(s.sport==="football")return`${s.teams[0].name} ${score(s,0)}, ${s.teams[1].name} ${score(s,1)}`; const c=s.cr;return[c.first===c.bat&&c.inn===1?c.bat:c.first,c.inn===2?c.bat:-1].filter(i=>i>=0).map(i=>`${s.teams[i].name} ${c.s[i].r}/${c.s[i].w} (${over(c.s[i].b)})`).join(", ")}
export function chase(s){const c=s.cr;if(c.inn===1)return`${s.overs} overs a side`;const tgt=c.s[c.first].r+1,x=c.s[c.bat],need=tgt-x.r,left=s.overs*6-x.b,N=(n,w)=>`${n} ${w}${n===1?"":"s"}`;if(need<=0)return`${s.teams[c.bat].name} won by ${N(10-x.w,"wicket")}`;if(x.w>=10||left<=0)return need===1?"Match tied":`${s.teams[c.first].name} won by ${N(need-1,"run")}`;return`Need ${need} from ${N(left,"ball")}`}
export const pack=o=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
export const unpack=h=>JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(h.replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))));
