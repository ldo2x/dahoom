/* ===== عدّاد المتصلين =====
   كل جهاز فاتح دحوم (الشاشة أو الجوال) يرسل نبضة كل دقيقة لـ Firestore: online/{رقم عشوائي للجهاز}.
   النبضة فيها بس الوقت ونوع الجهاز (s شاشة، p جوال) — بدون اسم ولا حساب.
   المتصل = نبضته من آخر دقيقتين. لوحة مشاريع صاحب اللعبة تعدّهم.
   لو Firebase مو متاح: ما يصير شي.
*/
(function(){
  const CFG = () => window.DAHOOM_FB || {};
  if(!CFG().apiKey || !CFG().projectId) return;
  const role = /remote\.html/.test(location.pathname) ? 'p' : 's';
  let id = null;
  try{ id = localStorage.getItem('dahoom_online_id'); }catch(e){}
  if(!id || !/^[a-z0-9]{16}$/.test(id)){
    const a = new Uint8Array(16); crypto.getRandomValues(a);
    id = Array.from(a, b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');
    try{ localStorage.setItem('dahoom_online_id', id); }catch(e){}
  }
  const url = `https://firestore.googleapis.com/v1/projects/${CFG().projectId}/databases/(default)/documents/online/${id}?key=${CFG().apiKey}`;
  let last = 0;
  function beat(){
    if(document.visibilityState !== 'visible' || Date.now() - last < 50000) return;
    last = Date.now();
    const body = { fields:{ at:{ timestampValue:new Date().toISOString() }, r:{ stringValue:role } } };
    fetch(url, { method:'PATCH', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body), keepalive:true }).catch(()=>{});
  }
  beat();
  setInterval(beat, 60000);
  document.addEventListener('visibilitychange', beat);
})();
