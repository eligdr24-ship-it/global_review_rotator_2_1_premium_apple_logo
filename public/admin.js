let PASS = '';
const $ = id => document.getElementById(id);
async function api(p,opt={}){
  opt.headers = { ...(opt.headers || {}), 'Content-Type':'application/json', 'x-admin-password':PASS };
  const r = await fetch(p,opt);
  const text = await r.text();
  let j;
  try { j = text ? JSON.parse(text) : {}; }
  catch { throw new Error(`Backend returned ${r.status}: ${text.slice(0,120)}`); }
  if(!r.ok) throw new Error(j.error || 'Request failed');
  return j;
}
function localTime(iso){ try { return new Date(iso).toLocaleString(); } catch { return iso || ''; } }
function esc(s){ return String(s || '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])); }
function renderReport(report){
  const daily = report?.daily || [];
  const history = report?.history || [];
  $('dailyReport').innerHTML = daily.map(d => `<div class="stat"><b>${d.doneCount}</b><span>${esc(d.day)}</span></div>`).join('') || '<p class="small">No data.</p>';
  $('historyRows').innerHTML = history.length ? history.map(h => `<tr><td>${esc(localTime(h.at))}</td><td>${esc(h.day)}</td><td class="break"><a href="${esc(h.link)}" target="_blank" rel="noopener">${esc(h.link)}</a></td><td>${esc(h.text)}</td></tr>`).join('') : '<tr><td colspan="4">No submissions yet.</td></tr>';
}
function stats(j){
  $('links').textContent = j.totalLinks;
  $('texts').textContent = j.totalTexts;
  $('done').textContent = j.doneToday;
  $('remain').textContent = j.textsRemaining;
  $('updated').textContent = j.updatedAt || '—';
  renderReport(j.report);
}
async function refresh(){ stats(await api('/api/admin/data')); }
$('loginBtn').onclick = async()=>{
  PASS = $('pass').value;
  const r = await fetch('/api/admin/login',{ method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({password:PASS}) });
  if(!r.ok) return alert('Wrong password');
  $('login').classList.add('hidden'); $('panel').classList.remove('hidden'); refresh();
};
function readWorkbook(file){
  return new Promise((resolve,reject)=>{
    const reader = new FileReader();
    reader.onload = e => {
      try{
        const wb = XLSX.read(new Uint8Array(e.target.result), { type:'array' });
        const sheetToCol = name => {
          const ws = wb.Sheets[name] || wb.Sheets[wb.SheetNames.find(s => s.toLowerCase() === name.toLowerCase())] || wb.Sheets[wb.SheetNames[0]];
          return XLSX.utils.sheet_to_json(ws,{header:1}).map(r => String(r[0] || '').trim()).filter(Boolean);
        };
        resolve({ links:sheetToCol('Links'), texts:sheetToCol('Texts') });
      }catch(err){ reject(err); }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}
$('upload').onclick = async()=>{
  try{
    const f = $('file').files[0];
    if(!f) return alert('Choose an Excel file first');
    const data = await readWorkbook(f);
    if(!confirm(`Replace current data with ${data.links.length} links and ${data.texts.length} texts?`)) return;
    const r = await api('/api/admin/upload',{ method:'POST', body:JSON.stringify(data) });
    stats(r.status); alert('Uploaded ✅');
  }catch(e){ alert(e.message); }
};
$('undo').onclick = async()=>stats((await api('/api/admin/undo',{method:'POST',body:'{}'})).status);
$('resetToday').onclick = async()=>{ if(confirm('Reset today submissions?')) stats((await api('/api/admin/reset-today',{method:'POST',body:'{}'})).status); };
$('resetAll').onclick = async()=>{ if(confirm('Reset ALL progress?')) stats((await api('/api/admin/reset-all',{method:'POST',body:'{}'})).status); };
