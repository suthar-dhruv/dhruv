const q = sel => document.querySelector(sel)
const tasksContainer = q('#tasksContainer')
const addTaskBtn = q('#addTask')
const clearTasksBtn = q('#clearTasks')
const generateBtn = q('#generate')
const previewBtn = q('#previewBtn')

function addTaskRow(value='', status=''){
  const div = document.createElement('div'); div.className='task-row'
  const t = document.createElement('input'); t.className='taskInput'; t.placeholder='Task title'; t.value = value
  const s = document.createElement('input'); s.className='taskStatus'; s.placeholder='Status (Done/In progress)'; s.style.width='140px'; s.value = status
  const rm = document.createElement('button'); rm.textContent='✕'; rm.style.marginLeft='8px'; rm.onclick = ()=> div.remove(); rm.style.background='transparent'; rm.style.border='none'; rm.style.color='var(--muted)'; rm.style.cursor='pointer'
  div.appendChild(t); div.appendChild(s); div.appendChild(rm)
  tasksContainer.appendChild(div)
  return div
}

addTaskBtn.onclick = (e)=>{ e.preventDefault(); addTaskRow() }
clearTasksBtn.onclick = (e)=>{ e.preventDefault(); tasksContainer.innerHTML=''; addTaskRow(); }

function collectData(){
  const company = q('#company').value
  const owner = q('#owner').value
  const name = q('#name').value.trim() || '—'
  const dept = q('#dept').value
  const month = q('#month').value.trim() || (new Date().toLocaleString('default',{month:'long', year:'numeric'}))
  const working = Number(q('#workingDays').value) || 0
  const present = Number(q('#presentDays').value) || 0
  const summary = q('#summary').value.trim() || '—'
  const tasks = Array.from(document.querySelectorAll('.task-row')).map(r => {
    const t = r.querySelector('.taskInput').value.trim(); const s = r.querySelector('.taskStatus').value.trim();
    return {title: t || '—', status: s || '—'}
  }).filter(x=> x.title !== '—' || x.status !== '—')
  const prod = working > 0 ? Math.round((present/working)*100) : 0
  return {company,owner,name,dept,month,working,present,summary,tasks,prod}
}

function renderPreview(){
  const data = collectData()
  q('#pvCompany').textContent = data.company
  q('#pvOwner').textContent = 'Owner: ' + data.owner
  q('#pvName').textContent = data.name
  q('#pvDept').textContent = data.dept
  q('#pvMonth').textContent = data.month
  q('#pvDate').textContent = (new Date()).toLocaleDateString()
  q('#pvSummary').textContent = data.summary
  q('#pvWorking').textContent = data.working
  q('#pvPresent').textContent = data.present
  q('#pvProd').textContent = data.prod + '%'
  const pvTasks = q('#pvTasks'); pvTasks.innerHTML = ''
  if(data.tasks.length===0){ pvTasks.innerHTML = '<div class="task-item">No tasks added</div>' }
  else{ data.tasks.forEach(t=>{ const d = document.createElement('div'); d.className='task-item'; d.textContent = t.title + ' — ' + t.status; pvTasks.appendChild(d) }) }
  q('#pvTaskCount').textContent = data.tasks.length
  q('#pvTaskDone').textContent = data.tasks.filter(t=> t.status.toLowerCase().includes('done')).length
}

document.querySelectorAll('input, textarea, select').forEach(el=> el.addEventListener('input', renderPreview))
renderPreview()

previewBtn.onclick = (e)=>{ e.preventDefault(); renderPreview(); window.scrollTo({top:0,behavior:'smooth'}) }

generateBtn.onclick = async (e)=>{
  e.preventDefault(); renderPreview();
  const data = collectData()
  const element = document.getElementById('reportPreview')
  const opt = {
    margin: 10,
    filename: `ReportCard_${data.name.replace(/\s+/g,'_')}_${data.month.replace(/\s+/g,'_')}.pdf`,
    image: { type: 'jpeg', quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };
  const origText = generateBtn.textContent; generateBtn.textContent = 'Generating...'; generateBtn.disabled = true
  try{
    await html2pdf().set(opt).from(element).save()
    // reset
    document.querySelectorAll('input:not([disabled]), textarea').forEach(el => el.value='')
    tasksContainer.innerHTML=''; addTaskRow()
    renderPreview()
  }catch(err){ alert('PDF generation failed: '+err.message) }
  generateBtn.disabled = false; generateBtn.textContent = origText
}

if(document.querySelectorAll('.task-row').length===0) addTaskRow()
