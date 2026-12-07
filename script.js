'use strict';
const KEY='estilo-hub-v1',cats=['Atendimento','Comercial','Financeiro','Operacional','Marketing','IA / Agentes','Integrações','Outros'],statuses=['Planejada','Em desenvolvimento','Em testes','Implementada','Projeto futuro'],colors=['#9b83c5','#5185cf','#d69c43','#43a477','#9a9a9f'];
const seed=[['Triagem de leads no WhatsApp','Atendimento','Planejada','Qualificar e direcionar contatos para a equipe comercial.','Cliente\nWhatsApp\nClassificação\nEquipe'],['Atendimento inteligente','Atendimento','Planejada','Organizar dúvidas e encaminhar solicitações.','Mensagem\nAnálise\nResposta\nEquipe'],['Follow-up comercial','Comercial','Projeto futuro','Acompanhar oportunidades comerciais.','CRM\nVerificação\nFollow-up'],['Captura de leads do site','Marketing','Projeto futuro','Organizar contatos recebidos pelo site.','Formulário\nValidação\nCRM'],['Organização de pedidos','Operacional','Projeto futuro','Centralizar informações de pedidos.','Pedido\nValidação\nRegistro'],['Relatórios automáticos','Financeiro','Projeto futuro','Consolidar informações para análise.','Coleta\nProcessamento\nRelatório']].map((a,i)=>({id:'demo'+i,name:a[0],category:a[1],status:a[2],summary:a[3],purpose:a[3],flow:a[4],problem:'A definir após análise do processo.',how:'Fluxo conceitual, sujeito a validação.',tools:'n8n (previsto)',benefits:'Redução de tarefas repetitivas (benefício esperado)',results:'Sem resultados medidos.',notes:'',media:'',public:false,demo:true}));
let data;try{data=JSON.parse(localStorage.getItem(KEY));if(!Array.isArray(data))data=seed}catch{data=seed}let page='catalog',category='Todas',search='',statusFilter='',selected=null;const app=document.querySelector('#app');const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const lines=s=>String(s||'').split('\n').map(x=>x.trim()).filter(Boolean);const options=(arr,val)=>arr.map(x=>`<option value="${esc(x)}" ${x===val?'selected':''}>${esc(t(x))}</option>`).join('');const icons={'Atendimento':'◉','Comercial':'↗','Financeiro':'▥','Operacional':'▣','Marketing':'◎','IA / Agentes':'✳','Integrações':'⇄','Outros':'◇'};const dot=s=>`<span class="status"><span class="dot" style="--dot:${colors[statuses.indexOf(s)]||'#999'}"></span>${esc(t(s))}</span>`;
function persist(next){try{localStorage.setItem(KEY,JSON.stringify(next));data=next;return true}catch{notify('Não foi possível salvar. Verifique o espaço do navegador.');return false}}
let timer;function notify(s){const message=t(s);const toast=document.querySelector('#toast');toast.textContent=message;toast.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('show'),3500)}
function go(p,id=null){page=p;selected=id;render();window.scrollTo(0,0)}
function head(title,sub,action=''){return `<div class="head"><div><div class="eyebrow">${t('Estilo Hub AI / Área de trabalho')}</div><h1>${title}</h1><p>${sub}</p></div>${action}</div>`}
function card(x){return `<article class="card" data-accent="${cats.indexOf(x.category)}" data-action="detail" data-id="${esc(x.id)}" tabindex="0" role="button" aria-label="${t('Abrir detalhes de')} ${esc(x.name)}"><div class="cardtop"><span class="tile">${icons[x.category]||'◇'}</span>${dot(x.status)}</div><div><div class="muted">${esc(t(x.category))}${x.demo?' · '+t('Exemplo'):''}</div><h3>${esc(x.name)}</h3></div><p>${esc(x.summary)}</p><div class="cardfoot row"><span class="openhint">${t('Clique para abrir')}</span>${x.status==='Projeto futuro'?`<span title="${t('Projeto futuro')}">🔒</span>`:`<span class="muted">`+t(x.public?'Portfólio':'Interno')+`</span>`}</div></article>`}
function renderCards(){const list=data.map(displayProject).filter(x=>(category==='Todas'||x.category===category)&&(!statusFilter||x.status===statusFilter)&&[x.name,x.summary,t(x.category),x.tools].join(' ').toLowerCase().includes(search.toLowerCase()));document.querySelector('#cards').innerHTML=list.length?list.map(card).join(''):`<div class="panel empty">${t('Nenhuma automação encontrada.')}</div>`;document.querySelector('#count').textContent=`${list.length} ${t(list.length===1?'projeto encontrado':'projetos encontrados')}`;}
const preferences = [
  { id: 'textSize', key: 'estilo-hub-text-size', label: 'Tamanho do texto', options: [['standard', 'Padrão'], ['large', 'Grande'], ['extra-large', 'Extra grande']] },
  { id: 'theme', key: 'estilo-hub-theme', label: 'Tema', options: [['dark', 'Escuro'], ['light', 'Claro']] },
  { id: 'language', key: 'estilo-hub-language', label: 'Idioma', options: [['pt-BR', 'Português'], ['en', 'English']] }
];

function applyPreference(id, value) {
  const root = document.documentElement;
  if (id === 'language') root.lang = value;
  else root.dataset[id] = value;
}

for (const pref of preferences) {
  let value = pref.options[0][0];
  try {
    const saved = localStorage.getItem(pref.key);
    if (pref.options.some(([code]) => code === saved)) value = saved;
  } catch { /* Use the default if browser storage is unavailable. */ }
  applyPreference(pref.id, value);
}

function translateSidebar() {
  document.querySelectorAll('[data-label]').forEach(el => { el.textContent = t(el.dataset.label); });
  document.querySelector('nav').setAttribute('aria-label', t('Menu principal'));
}
translateSidebar();

function renderSettings() {
  const fields = preferences.map(pref => {
    const selected = pref.id === 'language' ? document.documentElement.lang : document.documentElement.dataset[pref.id];
    const choices = pref.options.map(([value, label]) =>
      `<option value="${value}" ${selected === value ? 'selected' : ''}>${t(label)}</option>`
    ).join('');
    return `<label>${t(pref.label)}<select id="${pref.id}">${choices}</select></label>`;
  }).join('');
  app.innerHTML = head(t('Configurações'), t('Personalize a aparência e o idioma neste navegador.')) +
    `<section class="panel settings-panel"><h2>${t('Aparência')}</h2>${fields}</section>`;
  for (const pref of preferences) {
    document.getElementById(pref.id).onchange = event => {
      const value = event.target.value;
      applyPreference(pref.id, value);
      if (pref.id === 'language') {
        translateSidebar();
        renderSettings();
        document.getElementById(pref.id).focus();
      }
      try { localStorage.setItem(pref.key, value); }
      catch { notify('Preferência aplicada apenas nesta sessão.'); }
    };
  }
}

function displayProject(project) {
  if (!project.demo || document.documentElement.lang !== 'en') return project;
  const original = seed.find(example => example.id === project.id);
  if (!original) return project;
  const view = { ...project };
  for (const field of ['name', 'summary', 'purpose', 'problem', 'how', 'tools', 'benefits', 'results', 'flow']) {
    if (project[field] === original[field]) view[field] = project[field].split('\n').map(t).join('\n');
  }
  return view;
}
function render(){document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===(page==='detail'||page==='edit'?'catalog':page)));if(page==='catalog'){app.innerHTML=head(t('Catálogo de automações'),t('Organize soluções, documente processos e construa seu portfólio.'),`<button class="primary" data-page="new">＋ ${t('Nova automação')}</button>`)+`<div class="stats"><div class="stat"><strong>${data.length}</strong><span class="muted">${t('Projetos catalogados')}</span></div><div class="stat"><strong>${data.filter(x=>x.status==='Implementada').length}</strong><span class="muted">${t('Implementadas')}</span></div><div class="stat"><strong>${data.filter(x=>x.status==='Projeto futuro').length}</strong><span class="muted">${t('Projetos futuros')}</span></div></div><div class="toolbar"><input id="search" placeholder="${t('Buscar automações...')}" aria-label="${t('Buscar automações')}" value="${esc(search)}"><select id="statusFilter" aria-label="${t('Filtrar status')}"><option value="">${t('Todos os status')}</option>${options(statuses,statusFilter)}</select></div><div class="filters filters-accent">${['Todas',...cats].map(c=>`<button data-accent="${cats.indexOf(c)}" class="${c===category?'active':''}" data-category="${esc(c)}">${esc(t(c))}</button>`).join('')}</div><p class="muted" id="count"></p><div class="grid" id="cards"></div>`;renderCards();document.querySelector('#search').oninput=e=>{search=e.target.value;renderCards()};document.querySelector('#statusFilter').onchange=e=>{statusFilter=e.target.value;renderCards()};return}
if(page==='detail'){const project=data.find(a=>a.id===selected);if(!project)return go('catalog');const x=displayProject(project);const section=(title,v)=>`<section class="panel"><h2>${t(title)}</h2><p>${esc(v||t('A documentar'))}</p></section>`;app.innerHTML=`<button class="back" data-page="catalog">← ${t('Voltar ao catálogo')}</button>`+head(esc(x.name),esc(t(x.category))+' · '+esc(t(x.status)),`<button class="primary" data-action="edit" data-id="${esc(x.id)}">${t('Editar projeto')}</button>`)+(x.demo?`<div class="notice">${t('Projeto demonstrativo de planejamento. Não representa uma automação implementada.')}</div>`:'')+`<div class="detailgrid"><div>${section('Problema que resolve',x.problem)}${section('Para que serve',x.purpose)}${section('Como funciona',x.how)}${section('Como foi desenvolvida',x.development)}<section class="panel"><h2>${t('Ferramentas')}</h2><div class="tags">${String(x.tools||t('A definir')).split(',').map(t=>`<span class="tag">${esc(t.trim())}</span>`).join('')}</div></section></div><div><section class="panel"><h2>${t('Fluxo da automação')}</h2><div class="flow">${lines(x.flow).map((s,i)=>`${i?' <span>→</span> ':''}<span class="node">${esc(s)}</span>`).join('')||t('A documentar')}</div></section>${section('Benefícios',x.benefits)}${section('Resultados',x.results)}${section('Observações',x.notes)}${x.media&&/^https?:\/\//i.test(x.media)?`<section class="panel"><h2>${t('Demonstração')}</h2><a href="${esc(x.media)}" target="_blank" rel="noopener noreferrer">${t('Abrir demonstração')} ↗</a></section>`:''}</div></div><button class="danger" data-action="delete" data-id="${esc(x.id)}">${t('Excluir automação')}</button>`;return}
if(page==='new'||page==='edit'){const x=page==='edit'?data.find(a=>a.id===selected)||{}:{};const view=displayProject(x);const field=(name,label,type='text',req=false)=>`<label class="${type==='textarea'?'wide':''}">${t(label)}${req?' *':''}${type==='textarea'?`<textarea name="${name}" ${req?'required':''}>${esc(view[name])}</textarea>`:`<input name="${name}" type="${type}" value="${esc(view[name])}" ${req?'required':''}>`}</label>`;app.innerHTML=head(t(page==='edit'?'Editar automação':'Nova automação'),t('Registre a solução e sua evolução.'))+`<form id="editor" class="panel"><div class="formgrid">${field('name','Nome da automação','text',true)}<label>${t('Categoria')}<select name="category">${options(cats,x.category)}</select></label><label>Status<select name="status">${options(statuses,x.status)}</select></label>${field('tools','Ferramentas (separadas por vírgula)')}${field('summary','Resumo do card','textarea',true)}${field('problem','Problema que resolve','textarea')}${field('purpose','Para que serve','textarea')}${field('how','Como funciona','textarea')}${field('development','Como foi desenvolvida','textarea')}${field('flow','Fluxo (uma etapa por linha)','textarea')}${field('benefits','Benefícios','textarea')}${field('results','Resultados reais / métricas','textarea')}${field('notes','Observações internas','textarea')}${field('media','Link público para imagem ou vídeo','url')}<label class="check"><input name="public" type="checkbox" ${x.public?'checked':''}> ${t('Incluir na visão de portfólio')}</label></div><div class="notice">${t('A visão de portfólio é uma apresentação local, não uma área com controle de acesso. Não inclua informações confidenciais em projetos que for compartilhar.')}</div><div class="actions"><button type="button" data-page="catalog">${t('Cancelar')}</button><button class="primary" type="submit">${t('Salvar automação')}</button></div></form>`;document.querySelector('#editor').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),v=Object.fromEntries(f);for (const key of Object.keys(v)) {
  if (view[key] !== x[key] && v[key].replace(/\r\n/g,'\n') === view[key]) v[key] = x[key];
}v.public=f.has('public');v.id=x.id||('p-'+Date.now()+'-'+Math.random().toString(36).slice(2));v.demo=!!x.demo;const next=data.some(a=>a.id===v.id)?data.map(a=>a.id===v.id?v:a):[...data,v];if(persist(next)){notify('Automação salva');go('detail',v.id)}};return}
if(page==='portfolio'){const list=data.filter(x=>x.public).map(displayProject);app.innerHTML=head(t('Portfólio de automações'),t('Uma seleção dos projetos que você deseja apresentar.'))+(list.length?list.map(x=>`<section class="panel"><div class="hero" data-accent="${cats.indexOf(x.category)}"><div class="eyebrow">${esc(t(x.category))} · ${esc(t(x.status))}${x.demo?' · '+t('Exemplo'):''}</div><h2>${esc(x.name)}</h2><p>${esc(x.summary)}</p><p>${esc(x.purpose)}</p></div><div class="detailgrid" style="margin-top:20px"><div><h2>${t('Benefícios')}</h2><p>${esc(x.benefits||t('A documentar'))}</p></div><div><h2>${t('Resultados')}</h2><p>${esc(x.results||t('Ainda não medidos'))}</p><h2 style="margin-top:18px">${t('Ferramentas')}</h2><p>${esc(x.tools||t('A definir'))}</p></div></div></section>`).join(''):`<div class="panel empty"><h2>${t('Seu portfólio começa aqui.')}</h2><p>${t('Edite um projeto e marque a opção “Incluir na visão de portfólio”.')}</p><button style="margin-top:20px" data-page="catalog">${t('Abrir catálogo')}</button></div>`);return}
if (page === 'settings') return renderSettings();
if(page==='backup'){app.innerHTML=head(t('Backup de projetos'),t('Mantenha uma cópia dos registros do seu catálogo.'))+`<div class="panel"><h2>${t('Exportar catálogo')}</h2><p>${t('Gera um JSON com todos os registros, inclusive observações internas.')}</p><button style="margin-top:15px" class="primary" data-action="export">${t('Exportar JSON')}</button></div><div class="panel"><h2>${t('Importar catálogo')}</h2><p>${t('Substitui os registros atuais por uma cópia de backup.')}</p><button style="margin-top:15px" data-action="import">${t('Importar JSON')}</button></div>`}}
document.addEventListener('click',e=>{const card=e.target.closest('.card[data-action="detail"]');if(card && !e.target.closest('button,a,input,select,textarea,label')){return go('detail',card.dataset.id)}const b=e.target.closest('button');if(!b)return;if(b.dataset.page)return go(b.dataset.page);if(b.dataset.category){category=b.dataset.category;return render()}const a=b.dataset.action,id=b.dataset.id;if(a==='detail'||a==='edit')go(a,id);if(a==='delete'&&confirm(t('Excluir esta automação?'))){if(persist(data.filter(x=>x.id!==id)))go('catalog')}if(a==='export'){const u=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=u;link.download='estilo-hub-backup.json';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}if(a==='import')document.querySelector('#importFile').click()});
document.addEventListener('keydown',e=>{const card=e.target.closest?.('.card[data-action="detail"]');if(card && (e.key==='Enter' || e.key===' ')){e.preventDefault();go('detail',card.dataset.id)}});
document.querySelector('#importFile').onchange=async e=>{try{const file=e.target.files[0];if(!file)return;const v=JSON.parse(await file.text());if(!Array.isArray(v)||v.some(x=>!x||typeof x.id!=='string'||typeof x.name!=='string'||typeof x.summary!=='string'||!cats.includes(x.category)||!statuses.includes(x.status))||new Set(v.map(x=>x.id)).size!==v.length)throw Error();if(confirm(t('Substituir todos os projetos atuais?'))&&persist(v)){notify('Backup importado');go('catalog')}}catch{notify('Arquivo de backup inválido.')}finally{e.target.value=''}};render();
