(function buildDashboard(template, readResults) {
  const months = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
  const day = s => {
    let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s); 
    if (!m) { const a = /^(\d{1,2}) ([A-Za-z]{3}) (\d{4})$/.exec(s); if (a) m = [a[0], a[1], months.indexOf(a[2].toLowerCase()) + 1, a[3]]; }
    if (!m || +m[2] < 1 || +m[2] > 12 || +m[3] < 2000 || +m[3] > 2100) return null;
    const d = new Date(Date.UTC(+m[3], +m[2]-1, +m[1]));
    return d.getUTCDate() === +m[1] && d.getUTCMonth() === +m[2]-1 ? +d/86400000 : null;
  };
  const headers = [
    ["Row", "Date", "Seconds (enter)", "Puzzle"],
    ["Row", "Wordle Date", "Result", "Attempts"],
    ["Row", "Date", "Longshots (yds)", "Krillion (points)", "Farflung (km)", "MapTap"]
  ];
  const rows = (data, i) => {
    if (!data || data.truncated || typeof data.markdown !== 'string') throw Error("Sheet read was incomplete");
    const lines = data.markdown.split("\n").filter(x => x.startsWith("|") && x.endsWith("|")).map(x=>x.slice(1,-1).split("|").map(v=>v.trim()));
    if (JSON.stringify(lines[0]) !== JSON.stringify(headers[i])) throw Error("Unexpected worksheet schema");
    const found = lines.slice(2).filter(x => /^\d+$/.test(x[0]));
    if (found.length !== data.returned_matching_row_count || found.some(x=>x.length!==headers[i].length)) throw Error("Incomplete score rows");
    return found.map(x=>x.slice(1));
  };
  const v = (x,max) => /^\d{1,6}$/.test(x) && +x>0 && +x<=max ? +x : null;
  const games = Object.fromEntries(["mini","midi","wordle","long","krill","far","map"].map(k=>[k,new Map()]));
  const save=(k,d,n)=> {if (d!==null && n!==null && !games[k].has(d)) games[k].set(d,n);};
  for (const [d,s,p] of rows(readResults[0],0)) if (p==="Mini" || p==="Midi") save(p.toLowerCase(),day(d),v(s,86400));
  for (const [d,res,a] of rows(readResults[1],1)) { const m=/^([1-6Xx])\/6$/.exec(res); if (m) save("wordle",day(d),m[1].toUpperCase()==="X"?0:+m[1]); else if (v(a,6)!==null && !res) save("wordle",day(d),+a); }
  const web=["long","krill","far","map"], caps=[100000,100000,500,100000];
  for (const [d,...values] of rows(readResults[2],2)) for (let i=0;i<web.length;i++) save(web[i],day(d),v(values[i],caps[i]));
  const last=Math.max(...Object.values(games).flatMap(g=>[...g.keys()]));
  if (!Number.isFinite(last)) throw Error("No score dates");
  const arr=k=>[...games[k]].sort((a,b)=>b[0]-a[0]);
  const stats=(k,max=false)=> {const a=arr(k), all=a.map(x=>x[1]).filter(x=>x>0), recent=a.filter(x=>x[0]>=last-29 && x[1]>0).map(x=>x[1]); return { latest:a[0]?.[1]??null, best:all.length?(max?Math.max(...all):Math.min(...all)):null, avg:recent.length?recent.reduce((x,y)=>x+y)/recent.length:null };};
  const score=Object.fromEntries(Object.keys(games).map(k=>[k,stats(k,web.includes(k))]));
  let streak=0; const longLatest=arr("long")[0]?.[0]; while (games.long.has(longLatest-streak)) ++streak; score.long.streak=streak;
  const series=k=>Array.from({length:30},(_,i)=>games[k].get(last-29+i)??null);
  const wd=Array(7).fill(0); for(const [d,n] of games.wordle) if(d>=last-59 && n>0) wd[n]++;
  const heat=Array.from({length:70},(_,i)=>Object.values(games).filter(m=>m.has(last-69+i)).length);
  const keep={mini:['latest','best','avg'],midi:['latest','best','avg'],wordle:['latest','best','avg'],long:['latest','best','streak'],krill:['latest','best'],far:['latest'],map:['latest']};
  for(const [k,s] of Object.entries(score)) for(const p of Object.keys(s)) if(!keep[k].includes(p)) delete s[p];
  const ds={score,mini:series("mini"),midi:series("midi"),wd,heat,last};
  const placeholder = "{\"dashboardSnapshot\":null}";
  if (template.split(placeholder).length!==2) throw Error("Dashboard template placeholder missing or duplicated");
  return {html:template.replace(placeholder,JSON.stringify(ds)), data:ds};
})