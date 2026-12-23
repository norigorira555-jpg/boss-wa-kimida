// 公開前の検査: 画面のプログラムが読めるか、1戦が最後まで進むか
const fs = require('fs'), vm = require('vm');
const s = fs.readFileSync(__dirname + '/site/index.html', 'utf8');
const all = [...s.matchAll(/<script(?: id="core")?>([\s\S]*?)<\/script>/g)].map(m => m[1]);
if (all.length !== 2) throw new Error('プログラムの数が変わっています');
all.forEach(c => new vm.Script(c));
const { Game, PILOTS } = vm.runInThisContext('(()=>{' + all[0] + ';return{Game,PILOTS}})()');
PILOTS.forEach((p, i) => { const g = new Game(i); while (!g.over && g.t < 240) { g.boss.tx = g.hero.x; g.use(['fan', 'curtain', 'laser', 'missile'][Math.random() * 4 | 0]); g.step(1 / 60); g.ev.length = 0; } if (!g.over) throw new Error(p.name + ': 勝負がつきません'); console.log(p.name, g.over, Math.round(g.t) + '秒'); });
