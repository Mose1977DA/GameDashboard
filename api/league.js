const URL='https://script.google.com/macros/s/AKfycbwfsWyamhN2PiEKgGOda0HR9ESK9wXcWxwz7og4Jzvkiq_C853cRSoIBdI9j4V2DIh9/exec';
const activePlayers=['Dave','Anthony','Jen','Tilly','Gaz','Jess'];
module.exports=async(req,res)=>{
res.setHeader('Cache-Control','no-store');
try{
if(req.method==='GET'){
const r=await fetch(URL,{signal:AbortSignal.timeout(15000)});const d=await r.json();
if(!Array.isArray(d.leagueResults))throw Error('League feed unavailable');
return res.json({results:d.leagueResults.filter(row=>activePlayers.includes(row.player))});
}
if(req.method!=='POST')return res.status(405).json({error:'Method not allowed'});
const {player,date,game,score}=typeof req.body==='string'?JSON.parse(req.body):req.body||{};
if(!activePlayers.includes(player))return res.status(400).json({error:'Invalid player'});
if(!process.env.LEAGUE_API_KEY)throw Error('Missing server configuration');
const r=await fetch(URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({player,date,game,score,apiKey:process.env.LEAGUE_API_KEY}),redirect:'follow',signal:AbortSignal.timeout(20000)});
const d=await r.json();return res.status(d.success?200:400).json(d.success?{success:true,action:d.action}:{error:'Score rejected'});
}catch(e){return res.status(502).json({error:'League service unavailable'});}
};