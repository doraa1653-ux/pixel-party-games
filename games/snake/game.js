const progress = window.PixelPartyProgress || (() => { const k='pixelPartyProgressV1', read=()=>JSON.parse(localStorage.getItem(k)||'{"xp":0,"owned":["candy"],"equippedTheme":"candy","highScores":{}}'), write=d=>localStorage.setItem(k,JSON.stringify(d)); return { earn:n=>{const d=read();d.xp+=n;write(d)}, finish:(g,s)=>{const d=read();d.highScores[g]=Math.max(d.highScores[g]||0,s);d.xp+=Math.max(5,Math.floor(s/2));write(d)}, setupThemeSelect:s=>{const d=read();s.value=d.owned.includes(d.equippedTheme)?d.equippedTheme:'candy'} }; })();
const canvas = document.querySelector('#board');
const ctx = canvas.getContext('2d');
const scoreEl = document.querySelector('#score');
const message = document.querySelector('#message');
const size = 24;
const cell = canvas.width / size;
const themes = {
  candy: { bg: '#17172a', grid: '#272541', snake: '#ff5d8f', head: '#ffd84d', food: '#a8edcf' },
  midnight: { bg: '#071427', grid: '#122541', snake: '#88b6ff', head: '#a8edcf', food: '#ff8fb4' },
  mint: { bg: '#10261f', grid: '#1c3a30', snake: '#a8edcf', head: '#ffd84d', food: '#ff766f' }
};
let snake, food, dir, nextDir, score, loop, running = false, paused = false, gameXpAwarded = false;
function reset() { snake = [{x:12,y:12},{x:11,y:12},{x:10,y:12}]; food = {x:17,y:12}; dir = {x:1,y:0}; nextDir = dir; score = 0; paused = false; running = false; gameXpAwarded = false; scoreEl.textContent = score; message.textContent = 'Press an arrow key or WASD to start'; draw(); }
function finish() { if (gameXpAwarded) return; progress.saveHighScore('snake', score); gameXpAwarded = true; }
function start() { if (!running) { running = true; message.textContent = ''; tick(); } else if (paused) { paused = false; message.textContent = ''; tick(); } }
function tick() { clearTimeout(loop); if (!running || paused) return; dir = nextDir; const head = {x:snake[0].x+dir.x,y:snake[0].y+dir.y}; if (head.x<0||head.x>=size||head.y<0||head.y>=size||snake.some(p=>p.x===head.x&&p.y===head.y)) { finish(); running=false; message.textContent='Game over. Press New game.'; draw(); return; } snake.unshift(head); if (head.x===food.x&&head.y===food.y) { score++; scoreEl.textContent=score; progress.earn(10); progress.saveHighScore('snake',score); placeFood(); } else snake.pop(); draw(); loop=setTimeout(tick,Number(document.querySelector('#speed').value)); }
function placeFood() { do { food={x:Math.floor(Math.random()*size),y:Math.floor(Math.random()*size)}; } while (snake.some(p=>p.x===food.x&&p.y===food.y)); }
function draw() { const t=themes[document.querySelector('#theme').value]; ctx.fillStyle=t.bg; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.strokeStyle=t.grid; ctx.lineWidth=1; for(let i=1;i<size;i++){ctx.beginPath();ctx.moveTo(i*cell,0);ctx.lineTo(i*cell,canvas.height);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*cell);ctx.lineTo(canvas.width,i*cell);ctx.stroke();} ctx.fillStyle=t.food;ctx.beginPath();ctx.arc(food.x*cell+cell/2,food.y*cell+cell/2,cell*.29,0,Math.PI*2);ctx.fill();snake.forEach((p,i)=>{ctx.fillStyle=i===0?t.head:t.snake;ctx.beginPath();ctx.roundRect(p.x*cell+3,p.y*cell+3,cell-6,cell-6,5);ctx.fill();}); }
function setDirection(x,y) { if(dir.x+x===0&&dir.y+y===0)return; nextDir={x,y}; start(); }
document.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','w'].includes(k)){e.preventDefault();setDirection(0,-1)}if(['arrowdown','s'].includes(k)){e.preventDefault();setDirection(0,1)}if(['arrowleft','a'].includes(k)){e.preventDefault();setDirection(-1,0)}if(['arrowright','d'].includes(k)){e.preventDefault();setDirection(1,0)}if(k===' '&&running){paused=!paused;message.textContent=paused?'Paused.':'';if(!paused)tick();}});
document.querySelector('#restart').onclick=reset; document.querySelector('#speed').onchange=()=>{if(running)tick()}; document.querySelector('#theme').onchange=draw; progress.setupThemeSelect(document.querySelector('#theme')); reset();
