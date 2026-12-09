export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({error:"Method not allowed"});
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({error:"Server GEMINI_API_KEY is not configured"});
  try {
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(0,30) : [];
    if (!history.length) return res.status(400).json({error:"No history supplied"});
    const prompt = "Analyze WinGo 30-second history. BIG=5-9, SMALL=0-4. Return JSON only: {\"signal\":\"BIG|SMALL|NO SIGNAL\",\"confidence\":0,\"reason\":\"short\"}. Confidence is an evidence score, NOT win probability. If evidence is weak/random, return NO SIGNAL. Newest first: " + JSON.stringify(history);
    const url="https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key="+encodeURIComponent(key);
    const r=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{parts:[{text:prompt}]}],generationConfig:{temperature:0.2,responseMimeType:"application/json"}})});
    const j=await r.json(); if(!r.ok)return res.status(r.status).json({error:j.error?.message||"Gemini request failed"});
    const raw=j.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("")||"{}";
    let result;try{result=JSON.parse(raw)}catch{return res.status(502).json({error:"Invalid Gemini JSON"})}
    return res.status(200).json({result});
  } catch(e){return res.status(500).json({error:e.message||"Server error"})}
}