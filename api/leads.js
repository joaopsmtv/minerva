module.exports = async function (req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  const { nome, email, whatsapp, confirmacao, website } = req.body || {};
  if (website || confirmacao !== true || typeof nome !== 'string' ||
      nome.trim().length < 2 || nome.length > 120 ||
      typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      typeof whatsapp !== 'string' || !/^(?:55)?[1-9]\d{9,10}$/.test(whatsapp.replace(/\D/g,''))) {
    return res.status(400).json({ok:false, erro:'Confira seus dados e tente novamente.'});
  }
  try {
    const upstream = await fetch('https://script.google.com/macros/s/AKfycbxraxv3DOkh0mOG_z4Icqr-x_zfSnyIwKtKQ85ZznKYMWl3ocf8VybUrDjuPL_zpfYH/exec', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({nome:nome.trim(),email,whatsapp}), signal:AbortSignal.timeout(12000)
    });
    const reply = await upstream.json();
    if (!upstream.ok || reply.ok !== true) throw new Error('Registro indisponível');
    return res.json({ok:true});
  } catch {
    return res.status(502).json({ok:false, erro:'Não conseguimos salvar seu cadastro agora. Tente novamente.'});
  }
};