(function(){
  const key='pixelPartyProgressV1';
  const defaults={xp:100,totalXp:100,owned:['candy'],equippedTheme:'candy',highScores:{snake:0,tetris:0,pong:0},welcomeBonusClaimed:true};
  function read(){try{const raw=localStorage.getItem(key),saved=JSON.parse(raw||'{}');if(raw&&!saved.welcomeBonusClaimed){saved.xp=Number(saved.xp||0)+100;saved.totalXp=Number(saved.totalXp||0)+100;saved.welcomeBonusClaimed=true;localStorage.setItem(key,JSON.stringify(saved))}return { ...defaults,...saved,owned:Array.isArray(saved.owned)?saved.owned:defaults.owned,highScores:{...defaults.highScores,...(saved.highScores||{})}}}catch(e){return {...defaults,highScores:{...defaults.highScores}}}}
  function write(data){try{localStorage.setItem(key,JSON.stringify(data))}catch(e){};window.dispatchEvent(new CustomEvent('pixel-party-progress',{detail:data}));return data}
  function get(){return read()}
  function earn(amount){const d=read(),mult=d.owned.includes('xp-boost')?2:1,gained=Math.max(0,Math.round(amount*mult));d.xp+=gained;d.totalXp+=gained;write(d);return gained}
  function spend(amount){const d=read();if(d.xp<amount)return false;d.xp-=amount;write(d);return true}
  function buy(id,cost){const d=read();if(d.owned.includes(id))return true;if(d.xp<cost)return false;d.xp-=cost;d.owned.push(id);write(d);return true}
  function equipTheme(id){const d=read();if(!d.owned.includes(id))return false;d.equippedTheme=id;write(d);return true}
  function saveHighScore(game,score){const d=read();if(Number(score)>Number(d.highScores[game]||0)){d.highScores[game]=Number(score);write(d);return true}return false}
  function finish(game,score){const value=Number(score)||0;return {gained:0,best:saveHighScore(game,value)}}
  function setupThemeSelect(select){if(!select)return;const d=read();[...select.options].forEach(o=>{if(o.value!=='candy'&&!d.owned.includes(o.value)){o.disabled=true;o.textContent=o.textContent.replace(/ \(locked\)$/,'')+' (locked)'}});select.value=d.owned.includes(d.equippedTheme)?d.equippedTheme:'candy';select.addEventListener('change',()=>equipTheme(select.value))}
  window.PixelPartyProgress={get,earn,spend,buy,equipTheme,saveHighScore,finish,setupThemeSelect};
})();
