import fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),X=v=>v&&v.e,Y=x=>isFinite(x)?x:E('#NUM!');
const R=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/;
const N=v=>{if(typeof v=='number'||v==null)return v||0;if(X(v))return v;if(typeof v=='boolean')return+v;const m=R.exec(v);if(!m)return E('#VALUE!');return+m[1]/(m[2]?100:1);};
const T=v=>typeof v=='string'?v:v==null?'':X(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):''+ +v.toPrecision(15);
const H=v=>typeof v=='boolean'?v:X(v)?v:v==null?false:typeof v=='number'?!!v:/^true$/i.test(v)?true:/^false$/i.test(v)?false:E('#VALUE!');
const A=v=>({number:0,string:1}[typeof v]??2);
const bl=(v,t)=>v==null?({number:0,string:''}[typeof t]??false):v;
const D=(a,b)=>{a=bl(a,b);b=bl(b,a);const x=A(a),y=A(b);if(x!=y)return x<y?-1:1;const s=x==1?a.toLowerCase():+a,t=x==1?b.toLowerCase():+b;return(s>t)-(s<t);};
const L=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x==null||X(x)||A(x)!=A(v))continue;const o=D(x,v);if(!t){if(!o)return k;}else if(t*o<=0)f=k;else break;}return f;};
const EM=-2209161600000;
const G=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const Q=s=>[s.charCodeAt()-64,+s.slice(1)];
function parse(src){
const ts=[];let m;G.lastIndex=0;
while(m=G.exec(src))ts.push(m);
let i=0;
const isOp=v=>ts[i]?.[5]==v;
const bn=(nx,ops)=>()=>{let a=nx();while(ops.includes(ts[i]?.[5]))a=['b',ts[i++][5],a,nx()];return a;};
const prim=()=>{const t=ts[i++];if(t[1])return['l',+t[1]];if(t[2])return['l',t[2].slice(1,-1).replace(/""/g,'"')];if(t[3]){const p=t[3].replace(/\$/g,'').split(':');if(p.length<2)return['r',...Q(p[0])];const a=Q(p[0]),b=Q(p[1]);return['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];}if(t[4]){const w=t[4].toUpperCase();if(isOp('(')){i++;const a=[];if(!isOp(')')){a.push(cmp());while(isOp(',')){i++;a.push(cmp());}}if(!isOp(')'))throw 0;i++;return['f',w,a];}return w=='TRUE'?['l',true]:w=='FALSE'?['l',false]:['n',w];}if(t[5]=='('){const a=cmp();if(!isOp(')'))throw 0;i++;return a;}throw 0;};
const un=()=>isOp('-')||isOp('+')?['s',ts[i++][5],un()]:prim();
const pc=()=>{let a=un();while(isOp('%'))a=['p',a],i++;return a;};
const pw=bn(pc,'^'),pr=bn(pw,'*/'),sm=bn(pr,'+-'),cc=bn(sm,'&'),cmp=bn(cc,['=','<>','<','>','<=','>=']);
const t=cmp();if(i<ts.length)throw 0;return t;
}
let C=new Map(),Z=new Set();
const V=(c,r)=>{const x=C.get(r*32+c);if(!x||!x.f)return x?x.v:null;return Z.has(x)?E('#CIRC!'):x.v??(x.v=e(x.a)??0);};
const U=n=>n[0]=='g'?n.slice(1):n[0]=='r'?[n[1],n[2],n[1],n[2]]:null;
const k=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(V(c,r));return o;};
const g=(a,l)=>{if(!a.length||a.length>2)return E('#VALUE!');const t=T(e(a[0]));if(X(t))return t;const n=a[1]?IA(a,1):1;return X(n)?n:n<0?E('#VALUE!'):l?t.slice(0,n):t.slice(-n||1e9);};
const p=(a,i)=>{if(a.length-1)return E('#VALUE!');let n=N(e(a[0]));if(X(n))return n;n=Math.floor(n);if(n<61||n>2958465)return E('#NUM!');const d=new Date(EM+n*864e5);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][i];};
const IA=(a,i)=>{const v=N(e(a[i]));return X(v)?v:Math.trunc(v);};
const agg=(a,f)=>{const o=[];for(const n of a){const q=U(n);for(const v of q?k(q):[N(e(n))]){if(X(v))return v;if(typeof v=='number')o.push(v);}}return f(o);};
const F={__proto__:null,
SUM:a=>agg(a,x=>Y(x.reduce((s,v)=>s+v,0))),
AVERAGE:a=>agg(a,x=>x.length?Y(x.reduce((s,v)=>s+v,0)/x.length):E('#DIV/0!')),
MIN:a=>agg(a,x=>x.length?Math.min(...x):0),
MAX:a=>agg(a,x=>x.length?Math.max(...x):0),
COUNT:a=>{let n=0;for(const x of a){const q=U(x);if(q){for(const v of k(q))if(typeof v=='number')n++;}else{const v=e(x);if(typeof v=='number'||typeof v=='boolean'||typeof v=='string'&&!X(N(v)))n++;}}return n;},
IF:a=>{if(!a[1]||a[3])return E('#VALUE!');const c=H(e(a[0]));if(X(c))return c;return c?e(a[1]):a[2]?e(a[2]):false;},
VLOOKUP:a=>{if(!a[2]||a[4])return E('#VALUE!');const v=e(a[0]);if(X(v))return v;if(v==null)return E('#N/A');const q=U(a[1]);if(!q)return E('#VALUE!');const c=IA(a,2);if(X(c))return c;const ap=a[3]?H(e(a[3])):true;if(X(ap))return ap;if(c<1||c>q[2]-q[0]+1)return E(c<1?'#VALUE!':'#REF!');const w=L(v,k([q[0],q[1],q[0],q[3]]),ap?1:0);return w<0?E('#N/A'):V(q[0]+c-1,q[1]+w);},
INDEX:a=>{if(!a[1]||a[3])return E('#VALUE!');const q=U(a[0]);if(!q)return E('#VALUE!');let r=IA(a,1);if(X(r))return r;let c=1;if(a[2]){c=IA(a,2);if(X(c))return c;}else if(q[1]==q[3]&&q[2]>q[0]){c=r;r=1;}if(r<1||c<1||r>q[3]-q[1]+1||c>q[2]-q[0]+1)return E(r<1||c<1?'#VALUE!':'#REF!');return V(q[0]+c-1,q[1]+r-1);},
MATCH:a=>{if(!a[1]||a[3])return E('#VALUE!');const v=e(a[0]);if(X(v))return v;if(v==null)return E('#N/A');const q=U(a[1]);if(!q)return E('#VALUE!');let t=1;if(a[2]){t=IA(a,2);if(X(t))return t;t=Math.sign(t);}if(q[1]-q[3]&&q[0]-q[2])return E('#N/A');const w=L(v,k(q),t);return w<0?E('#N/A'):w+1;},
CONCAT:a=>{let o='';for(const x of a){const q=U(x);for(const v of q?k(q):[e(x)]){const t=T(v);if(X(t))return t;o+=t;}}return o;},
LEFT:a=>g(a,1),
RIGHT:a=>g(a,0),
LEN:a=>{if(a.length-1)return E('#VALUE!');const t=T(e(a[0]));return X(t)?t:t.length;},
DATE:a=>{if(a.length-3)return E('#VALUE!');const z=[IA(a,0),IA(a,1),IA(a,2)];for(const v of z)if(X(v))return v;if(z[0]<1900||z[0]>9999)return E('#NUM!');const s=Math.round((Date.UTC(z[0],z[1]-1,z[2])-EM)/864e5);if(s<61||s>2958465)return E('#NUM!');return s;},
YEAR:a=>p(a,0),
MONTH:a=>p(a,1),
DAY:a=>p(a,2),
};
function B(o,a,b){
if(o=='&'){const s=T(a),t=T(b);return X(s)?s:X(t)?t:s+t;}
if(/[=<>]/.test(o)){if(X(a))return a;if(X(b))return b;const c=D(a,b);return o=='='?!c:o=='<>'?!!c:o=='<'?c<0:o=='>'?c>0:o=='<='?c<=0:c>=0;}
const x=N(a),y=N(b);if(X(x))return x;if(X(y))return y;
if('+-*'.includes(o))return Y(o=='+'?x+y:o=='-'?x-y:x*y);
if(o=='/')return!y?E('#DIV/0!'):Y(x/y);
if(!x)return!y?E('#NUM!'):y<0?E('#DIV/0!'):0;
const q=x**y;
return q!=q?E('#NUM!'):Y(q);
}
function e(n){
switch(n[0]){
case 'l':return n[1];
case 'r':return V(n[1],n[2]);
case 'g':return E('#VALUE!');
case 'n':return E('#NAME?');
case 's':{const v=e(n[2]),x=N(v);return n[1]=='+'?v:X(x)?x:-x||0;}
case 'p':{const x=N(e(n[1]));return X(x)?x:x/100;}
case 'f':{const f=F[n[1]];return f?f(n[2]):E('#NAME?');}
case 'b':return B(n[1],e(n[2]),e(n[3]));
}
}
const w=v=>X(v)?v.e:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+ +v;
function wb(text){
C=new Map();Z=new Set();
const order=[];
for(const line of text.split('\n')){
if(!line)continue;
const[ref,s]=line.split('\t'),[c,r]=Q(ref),x={c,r,ref};
if(s[0]=='='){x.f=1;x.a=parse(s.slice(1));order.push(x);}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
C.set(r*32+c,x);
}
const fl=[...C.values()].filter(x=>x.f);
const dp=x=>{const o=new Set();const wk=n=>{const kk=n[0];if(kk=='r'){const y=C.get(n[2]*32+n[1]);y?.f&&o.add(y);}else if(kk=='g'){for(const y of fl)if(y.c>=n[1]&&y.c<=n[3]&&y.r>=n[2]&&y.r<=n[4])o.add(y);}else if(kk=='f'){for(const a of n[2])wk(a);}else n.forEach((v,i)=>i&&Array.isArray(v)&&wk(v));};wk(x.a);return[...o];};
for(const f of fl){const s=new Set([f]),q=dp(f);while(q.length){const x=q.pop();if(x==f){Z.add(f);break;}if(!s.has(x))s.add(x),q.push(...dp(x));}}
return order.map(x=>x.ref+'\t'+w(V(x.c,x.r))+'\n').join('');
}
for(const id of fs.readdirSync(I)){const o=O+'/'+id;fs.mkdirSync(o,{recursive:true});fs.writeFileSync(o+'/values.txt',wb(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')));}
