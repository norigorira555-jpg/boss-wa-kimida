const fs=require('fs'),vm=require('vm');
const src=fs.readFileSync(__dirname+'/site/index.html','utf8').match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const {Game}=vm.runInThisContext('(()=>{'+src+';return{Game}})()');
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 人の手を想定: 判断は0.25秒に1回
const one=k=>(g)=>{g.boss.tx=g.hero.x;g.use('ult');g.use(k)};
const bots={
 idle:()=>{},
 fan:one('fan'),curtain:one('curtain'),laser:one('laser'),missile:one('missile'),
 masher:(g,r)=>{if(r()<.2)g.boss.tx=60+r()*240;g.use('ult');g.use(['fan','curtain','laser','missile'][r()*4|0])},
 // 考えて戦う人: 相手の真上を避けて撃たれにくくし、見切られていない技を選び、幕で道を狭めてから撃つ
 smart:(g)=>{const b=g.boss,h=g.hero;b.ty=112;b.tx=h.x+(h.x<180?75:-75);if(g.laser)b.tx=h.x;if(!h.dead)g.use('ult');
  if(h.dead||h.inv>.6)return;const near=g.bul.some(q=>q.k==='curtain'&&h.y-q.y<200&&h.y>q.y);
  const ks=['fan','laser','missile','curtain'].sort((a,c)=>g.fam[a]-g.fam[c]+(near?(a==='curtain')-(c==='curtain'):0));if(b.en>45||near)for(const k of ks)if(g.use(k))break},
 combo:(g)=>{const b=g.boss,h=g.hero;b.tx=h.x;b.ty=130;g.use('ult');
  const near=g.bul.some(q=>q.k==='curtain'&&h.y-q.y<170&&h.y>q.y),any=g.bul.some(q=>q.k==='curtain'&&q.y<h.y);
  if(!any&&b.en>55)g.use('curtain');else if(near||b.en>95){const ks=['fan','laser','missile'].sort((a,c)=>g.fam[a]-g.fam[c]);for(const k of ks)if(g.use(k))break}},
 far:(g)=>{const b=g.boss,h=g.hero;b.tx=h.x;b.ty=84;g.use('ult');
  const near=g.bul.some(q=>q.k==='curtain'&&h.y-q.y<170&&h.y>q.y),any=g.bul.some(q=>q.k==='curtain'&&q.y<h.y);
  if(!any&&b.en>55)g.use('curtain');else if(near||b.en>95){const ks=['fan','laser','missile'].sort((a,c)=>g.fam[a]-g.fam[c]);for(const k of ks)if(g.use(k))break}}
};
const N=+process.argv[2]||60,only=process.argv[3];
for(const n in bots){if(only&&!only.split(',').includes(n))continue;let row=n.padEnd(8);for(let l=0;l<5;l++){let w=0,T=0,lv=0;for(let i=0;i<N;i++){const r=rng(i*977+l*31+7),g=new Game(l,r);let c=0;while(!g.over&&g.t<240){if((c+=1/60)>.25){c=0;bots[n](g,r)}g.step(1/60);g.ev.length=0}w+=g.over==='win';T+=g.t;lv+=g.p.lives-g.hero.lives}row+=` | ${(w/N*100).toFixed(0).padStart(3)}% ${(T/N).toFixed(0).padStart(3)}s ${(lv/N).toFixed(1)}`}console.log(row)}
