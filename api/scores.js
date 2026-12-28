module.exports = async function handler(req,res) {
  res.setHeader('Cache-Control','no-store');
  try {
    const response = await fetch("https://script.google.com/macros/s/AKfycbwfsWyamhN2PiEKgGOda0HR9ESK9wXcWxwz7og4Jzvkiq_C853cRSoIBdI9j4V2DIh9/exec", {redirect:'follow',signal:AbortSignal.timeout(12000)});
    if (!response.ok) throw Error('Upstream HTTP '+response.status);
    const data=await response.json();
    if (!Array.isArray(data.crosswords)||!Array.isArray(data.wordle)||!Array.isArray(data.webGames)) throw Error('Unexpected data format');
    const pick=(r,keys)=>Object.fromEntries(keys.map(k=>[k,r[k]]));
    res.status(200).json({updatedAt:data.updatedAt,crosswords:data.crosswords.map(r=>pick(r,['date','puzzle','seconds'])),wordle:data.wordle.map(r=>pick(r,['date','attempts'])),webGames:data.webGames.map(r=>pick(r,['date','longshots','krillion','farflung','maptap','connections','strands','lowball']))});
  } catch(e) {res.status(502).json({error:'Score source unavailable'});}
};