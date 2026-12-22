/* node coach/generer.js : reconstruit coach/exos.js depuis les programmes d'Atlas (à relancer si un exercice change). */
const fs=require("fs"),R=__dirname+"/../",src=fs.readFileSync(__dirname+"/coach.js","utf8");
const APPS={P:"plastron",E:"envergure",A:"ascension",C:"carrure",L:"levier",R:"ressort",T:"rempart",G:"etau"},lib={},out={};
for(const k in APPS)lib[k]=new Function(fs.readFileSync(R+APPS[k]+"/programme.js","utf8")+";return APP")().X;
const todo=[...new Set(src.slice(src.indexOf("const SLOT"),src.indexOf("const SEM")).match(/\b[PEACLRTG]:[a-z0-9]+/g))];
while(todo.length){const id=todo.shift();if(out[id])continue;const [k,i]=id.split(":"),x=lib[k][i];if(!x)throw id;const o={a:APPS[k],i};
 for(const p of ["n","f","t","w","sec","q","rg","tp","side","one","lb","inc","c","e","why"])if(x[p]!=null&&!(p==="rg"&&id==="A:str"))o[p]=x[p];
 if(x.next){o.next=k+":"+x.next;todo.push(o.next)}out[id]=o}
fs.writeFileSync(__dirname+"/exos.js","/* Généré par coach/generer.js, ne pas modifier à la main. */\nconst EXO="+JSON.stringify(out)+";\n");console.log(Object.keys(out).length,"exercices");
