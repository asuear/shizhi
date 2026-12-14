const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cloud=window.shizhiCloud;
const safeImage=s=>typeof s==='string'&&(/^data:image\/(png|jpeg|webp|gif);base64,[a-zA-Z0-9+/=]+$/.test(s)||cloud.isPublicImage(s))?s:'';
const seed=[
{id:'demo-1',title:'从零开始，理解设计中的配色',category:'设计创意',minutes:15,summary:'告别凭感觉选颜色，掌握色彩搭配的基础逻辑，让你的设计更有秩序。',art:1,symbol:'Aa',word:'COLOR & CREATIVE',steps:[{title:'从一个主色开始',text:'先想一想你的作品想传达什么感受。平静、自然的主题适合低饱和度绿色；活泼的主题可以尝试明亮的暖色。\n选定一个主色，再选一个相近的浅色作为背景。'},{title:'用比例建立秩序',text:'尝试 60 / 30 / 10 的配色比例：60% 用于背景，30% 用于主要内容，10% 用作强调。\n这只是起点，可以根据实际效果调整。'},{title:'检查文字是否清晰',text:'将正文放在背景上，检查阅读是否轻松。避免在浅色背景上使用太浅的文字，也不要只靠颜色表达状态。\n练习：用同一份内容制作两套配色，比较哪一套更容易阅读。'}]},
{id:'demo-2',title:'搭建属于自己的知识管理系统',category:'效率办公',minutes:20,summary:'从收集到输出，用简单的方法，把零散的知识变成可以调用的能力。',art:2,symbol:'▤',word:'ORGANIZE YOUR MIND',steps:[{title:'建立一个统一收件箱',text:'为临时收集的文章、想法和笔记建立一个入口。先记录，再整理，降低收集的成本。'},{title:'围绕问题整理笔记',text:'用「我要解决什么问题」代替大量复杂分类。每条笔记写上来源和你自己的理解。'},{title:'每周做一次小回顾',text:'用 15 分钟清空收件箱。选一条笔记，写出一个可以马上使用的行动。知识在使用时才会变得熟悉。'}]},
{id:'demo-3',title:'写下你的第一行 HTML 代码',category:'编程技术',minutes:12,summary:'认识网页的基本结构，用几个简单标签，搭建你的第一个页面。',art:3,symbol:'</>',word:'HELLO, NEW WORLD',steps:[{title:'准备一个文本文件',text:'打开文本编辑器，新建一个文件，保存为 index.html。扩展名需要是 .html。'},{title:'写入网页结构',text:'试试下面这段代码：\n<!doctype html>\n<html lang="zh-CN">\n<head><meta charset="UTF-8"><title>我的网页</title></head>\n<body><h1>你好，世界！</h1><p>这是我的第一个网页。</p></body>\n</html>'},{title:'在浏览器中打开',text:'保存文件，用浏览器打开。你会看到一个大标题和一段文字。修改文字并保存，再刷新页面，观察变化。'}]},
{id:'demo-4',title:'手机摄影：发现日常里的好构图',category:'生活技能',minutes:10,summary:'不用昂贵设备，从光线、角度和留白开始，记录生活的小小美好。',art:4,symbol:'◉',word:'CAPTURE EVERYDAY',steps:[{title:'先寻找柔和的光',text:'靠近窗边，关闭闪光灯，观察自然光从哪个方向照到主体上。柔和的侧光适合练习。'},{title:'让画面只有一个重点',text:'开启相机网格线，尝试把主体放在三分线附近。稍微移动位置，避开杂乱的背景。'},{title:'给画面一点留白',text:'拍一张近景，再退后拍一张。比较两张照片里主体与环境的关系。选出最能传达感受的一张。'}]},
{id:'demo-5',title:'用番茄工作法，找回专注的节奏',category:'效率办公',minutes:8,summary:'一次只做一件事，建立适合自己的专注与休息节奏，让行动轻一点。',art:5,symbol:'◷',word:'MAKE TIME FOR FOCUS',steps:[{title:'选一个足够小的任务',text:'把「写完报告」改为「写出报告的三个要点」。任务需要清楚，并能在一次专注中推进。'},{title:'专注 25 分钟',text:'设置计时器，关掉通知。如果想到别的事，把它记在纸上，然后回到当前任务。时间长度可以根据自己调整。'},{title:'休息，然后回顾',text:'起身活动，休息 5 分钟。结束后记录刚才完成的内容，再决定下一步。不要用一次没完成来评价自己的能力。'}]},
{id:'demo-6',title:'给绿植新手的第一份养护指南',category:'生活技能',minutes:10,summary:'了解光照、浇水与日常观察，和你的第一株绿植一起慢慢生长。',art:6,symbol:'✳',word:'GROW A LITTLE DAILY',steps:[{title:'先认识你的植物',text:'确认植物的品种和基本需求。不同品种对光照、温度和水分的需求差别很大，先查找对应养护说明。'},{title:'观察光照与土壤',text:'记录摆放位置一天中的光照变化。浇水前检查土壤状态，避免只按固定日期机械浇水。花盆需要有排水孔。'},{title:'建立一份观察记录',text:'每周拍一张照片，记录叶片变化、浇水时间和环境变化。遇到异常先辨别原因，再调整一个因素观察。'}]}
].map((t,i)=>({...t,createdAt:Date.now()-i*86400000,mine:false,cover:'',saved:false,status:'new'}));
let admin=false,cloudReady=false,syncing=false,db,tutorials=[],view='all',category='全部',query='',currentId=null,editorSession=null,libraryRevision=0,cover='',toastTimer,pendingImages=0;

function toast(message) {
  const el = $('#toast');
  ($('dialog[open]') || document.body).append(el);
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3200);
}
function openDB(){return new Promise((resolve,reject)=>{const r=indexedDB.open('shizhi-cloud-progress',1);r.onupgradeneeded=()=>r.result.createObjectStore('tutorials',{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function transaction(mode,action){return new Promise((resolve,reject)=>{const tx=db.transaction('tutorials',mode);let value;action(tx.objectStore('tutorials'),x=>value=x);tx.oncomplete=()=>resolve(value);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
function localMeta(t){return {id:t.id,saved:!!t.saved,status:t.status||'new'};}
function replaceTutorial(t){const i=tutorials.findIndex(x=>x.id===t.id);if(i<0)tutorials.push(t);else tutorials[i]=t;updateAccess();render();}
async function put(t){
  replaceTutorial(t);
  if(db) await transaction('readwrite',store=>store.put(localMeta(t)));
}
async function publishTutorial(t, session){
  const remote=await cloud.publish(t,session.original,(done,total) => {
    if (editorSession === session) $('#save-btn').textContent = done === total ? '发布中…' : '上传附件 '+percent(done,total);
  });
  libraryRevision++;
  const merged={...remote,saved:!!t.saved,status:t.status||'new',mine:true};
  replaceTutorial(merged);
  if(db) try{await transaction('readwrite',store=>store.put(localMeta(merged)));}catch{toast('教程已发布，但本机学习状态保存失败');}
}

const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
const categories = { '设计创意':'art', '效率办公':'bag', '编程技术':'code', '生活技能':'leaf', '其他':'book' };
const views = {
  all: ['教程库', '暂时还没有公开教程', '新教程发布后会出现在这里。', () => true],
  saved: ['我的收藏', '还没有收藏', '点击教程右上角的书签，就能在这里找到它。', t => t.saved],
  progress: ['继续学习', '还没有正在学习的教程', '打开一篇教程，就能在这里继续学习。', t => t.status === 'reading'],
  done: ['已学完', '还没有学完的教程', '读完后点「完成学习」，就能在这里复习。', t => t.status === 'done'],
  mine: ['我的创作', '还没有发布教程', '创建你的第一篇图文教程。', t => t.mine]
};

function tone(t) {
  return Object.hasOwn(categories,t.category) ? categories[t.category] : 'book';
}
function categoryTag(t) {
  return `<span class="card-category" data-tone="${tone(t)}">${esc(t.category)}</span>`;
}
function details(t) {
  const attachments = t.attachments?.length ? `<span>${icon('clip')}${t.attachments.length} 个附件</span>` : '';
  return `<span>${icon('clock')}${esc(t.minutes)} 分钟</span><span>${icon('layers')}${t.steps.length} 个步骤</span>${attachments}`;
}
function card(t) {
  const action = t.status === 'done' ? '复习教程' : t.status === 'reading' ? '继续学习' : '开始学习';
  const cover = safeImage(t.cover);
  const summary = typeof t.summary === 'string' && t.summary.trim() !== t.title.trim() ? `<p>${esc(t.summary)}</p>` : '';
  return `<article class="card">
    <button class="card-open" data-open="${esc(t.id)}">
      <div class="card-cover" aria-hidden="true">
        <div class="art-cover" data-tone="${tone(t)}">${icon(tone(t))}</div>
        ${cover ? `<img alt="" loading="lazy" decoding="async" src="${esc(cover)}">` : ''}
      </div>
      <div class="card-body">
        ${categoryTag(t)}
        <h3>${esc(t.title)}</h3>
        ${summary}
        <div class="card-meta">${details(t)}<span class="learning">${action}${icon('arrow')}</span></div>
      </div>
    </button>
    <button class="bookmark" data-save="${esc(t.id)}" aria-pressed="${!!t.saved}"
      title="${t.saved?'取消收藏':'收藏教程'}" aria-label="收藏：${esc(t.title)}">${icon('saved')}</button>
  </article>`;
}

// Keep small uploads at their original size and preserve the category art on failure.
$('#cards').addEventListener('load', event => {
  const img = event.target;
  if (img.tagName !== 'IMG') return;
  if (img.naturalWidth < 250 || img.naturalHeight < 125) img.classList.add('small-cover');
  img.previousElementSibling.querySelector('.icon').setAttribute('hidden','');
}, true);
$('#cards').addEventListener('error', event => {
  if (event.target.tagName === 'IMG') event.target.remove();
}, true);

function renderPicks() {
  const panel = $('#picks');
  panel.hidden = tutorials.length < 3 || view !== 'all' || category !== '全部' || !!query;
  if (panel.hidden) return;
  const latest = [...tutorials].sort((a,b) => b.createdAt - a.createdAt);
  const quick = latest.slice(1).sort((a,b) => a.minutes - b.minutes)[0];
  const detailed = latest.slice(1).filter(t => t !== quick).sort((a,b) => b.steps.length - a.steps.length)[0];
  const choices = [[latest[0],'最近发布'],[quick,'短时学习'],[detailed,'分步练习']];
  $('#picks > div').innerHTML = choices.map(([t,label]) =>
    `<button class="pick" data-pick="${esc(t.id)}"><span>${label}</span><strong>${esc(t.title)}</strong>
      <small>${esc(t.category)} · ${esc(t.minutes)} 分钟 · ${t.steps.length} 步</small>${icon('arrow')}</button>`
  ).join('');
}

function render() {
  const focused = document.activeElement;
  const key = ['open','save','pick'].find(k => focused?.dataset[k]);
  const [name,emptyTitle,hint,visible] = views[view];
  $('#view-title').textContent = name;
  $$('[data-view]').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === view));
  $$('.filter').forEach(b => b.setAttribute('aria-pressed', b.dataset.category === category));
  $('#clear-search').hidden = !$('#search').value;
  $('.query').hidden = !query;
  $('#query-label').textContent = query ? `搜索「${query}」` : '';
  if (!cloudReady) return;

  for (const tab of ['all','saved','progress','done']) {
    $(`#${tab}-count`).textContent = tutorials.filter(views[tab][3]).length;
  }
  renderPicks();
  const terms = query.toLowerCase().split(/\s+/);
  const list = tutorials.filter(t => {
    if (!visible(t) || (category !== '全部' && t.category !== category)) return false;
    if (!query) return true;
    const content = [t.title,t.summary,t.category,...(t.attachments || []).map(f => f.name),...t.steps.map(s => `${s.title} ${s.text}`)].join(' ').toLowerCase();
    return terms.every(term => content.includes(term));
  });
  const sort = $('#sort').value;
  list.sort(sort === 'title' ? (a,b) => a.title.localeCompare(b.title,'zh')
    : sort === 'short' ? (a,b) => a.minutes-b.minutes : (a,b) => b.createdAt-a.createdAt);
  $('#library-count').textContent = `${list.length} 篇`;
  $('#empty').hidden = !!list.length;
  const filtered = !!query || category !== '全部';
  if (!list.length) {
    $('#empty h3').textContent = filtered ? '没有找到匹配的教程' : emptyTitle;
    $('#empty p').textContent = filtered ? '可以换个关键词，或清空筛选条件。' : hint;
    $('#reset-filters').hidden = !filtered && (view === 'all' || view === 'mine');
    $('#reset-filters').textContent = filtered ? '清空筛选' : '查看全部教程';
    $('#empty-create').hidden = !admin || filtered || !['all','mine'].includes(view);
  }
  $('#cards').innerHTML = list.map(card).join('');
  if (key) {
    const target = $$(`[data-${key}]`).find(b => b.dataset[key] === focused.dataset[key]);
    (target || $('#library')).focus({preventScroll:true});
  }
}

function showLibrary() {
  $('#library').focus({preventScroll:true});
  $('#library').scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function switchView(name) {
  view = name;
  category = '全部';
  query = $('#search').value = '';
  render();
  showLibrary();
}
$$('[data-view]').forEach(b => b.onclick = () => switchView(b.dataset.view));
$('#reset-filters').onclick = () => switchView(query || category !== '全部' ? view : 'all');
$('#reset-search').onclick = () => switchView(view);
$('#search').oninput = e => {
  query = e.target.value.trim();
  render();
};
$('#clear-search').onclick = () => {
  query = $('#search').value = '';
  $('#search').focus();
  render();
};
$('#search-form').onsubmit = e => {
  e.preventDefault();
  showLibrary();
};
$('#filters').onclick = e => {
  const b = e.target.closest('[data-category]');
  if (b) {
    category = b.dataset.category;
    render();
  }
};
$('#sort').onchange = render;
$$('button[data-layout]').forEach(button => button.onclick = () => {
  $('#cards').dataset.layout = button.dataset.layout;
  $$('button[data-layout]').forEach(b => b.setAttribute('aria-pressed', b === button));
});
$('#picks').onclick = e => {
  const b = e.target.closest('[data-pick]');
  if (b) readTutorial(b.dataset.pick);
};
document.addEventListener('keydown', e => {
  if ($('dialog[open]')) return;
  if (e.key === 'Escape' && $('#tools').open) {
    $('#tools').open = false;
    $('#tools summary').focus();
  }
  if (e.key === '/' && !e.ctrlKey && !e.altKey && !e.metaKey && !e.target.matches('input,textarea,select')) {
    e.preventDefault();
    $('#search').focus();
  }
});
document.addEventListener('click', e => {
  if (!e.target.closest('#tools') || e.target.closest('.tool-menu button')) $('#tools').open = false;
});

function addStep(data = {}) {
  const el = document.createElement('section');
  el.className = 'step-edit';
  const image = safeImage(data.image);
  el.innerHTML = `<div class="step-bar"><span></span><button type="button" class="remove-step text-btn">移除</button></div>
    <input class="step-title" placeholder="步骤标题" required maxlength="100" value="${esc(data.title)}">
    <textarea class="step-text" placeholder="详细描述这一步的操作方法…" required maxlength="20000">${esc(data.text)}</textarea>
    <label class="step-image-label">${icon('upload')}添加或替换步骤图片<input class="step-upload sr-only" type="file" accept="image/*"></label>
    <img class="step-image" alt="步骤配图" ${image ? `src="${esc(image)}"` : 'hidden'}>
    <button class="clear-image text-btn" type="button" ${image ? '' : 'hidden'}>移除图片</button>`;
  $('#steps-editor').append(el);
  renumber();
}
function renumber() {
  $$('.step-edit').forEach((s,i) => {
    const name = `步骤 ${String(i+1).padStart(2,'0')}`;
    s.querySelector('.step-bar span').textContent = name;
    s.querySelector('.step-title').setAttribute('aria-label', name + ' 标题');
    s.querySelector('.step-text').setAttribute('aria-label', name + ' 说明');
  });
}
const files = window.tutorialFiles;
function fileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024*1024) return `${Math.ceil(bytes/1024)} KB`;
  return `${Number((bytes/1024/1024).toFixed(1))} MB`;
}
function fileRow(item,index,editing) {
  const installer = files.installer(item.name);
  const ext = esc(item.name.split('.').pop().toUpperCase());
  const status = editing ? (item.file ? ' · 待上传' : ' · 已上传') : '';
  const control = editing
    ? `<button class="text-btn danger" type="button" data-remove-file="${index}" aria-label="移除 ${esc(item.name)}">移除</button>`
    : `<button class="outline" data-download-file="${index}" aria-label="下载 ${esc(item.name)}">${icon('download')}下载</button>`;
  return `<div class="file-row">
    <span class="file-type ${installer?'installer':''}">${ext}</span>
    <span class="file-info"><b>${esc(item.name)}</b><small>${installer?'安装包 · ':''}${fileSize(item.size)}${status}</small></span>
    ${control}
  </div>`;
}
function showFiles() {
  const items = editorSession.attachments;
  $('#attachment-count').textContent = `${items.length} / ${files.maxCount}`;
  $('#attachment-list').innerHTML = items.map((item,i) => fileRow(item,i,true)).join('');
  $('#attachment-error').textContent = '';
}
function selectFiles(selected) {
  if (!selected.length || editorSession.publishing) return;
  const items = [...editorSession.attachments,...Array.from(selected,file => ({name:file.name,size:file.size,file}))];
  try {
    files.validateList(items);
    editorSession.attachments = items;
    showFiles();
  } catch (error) {
    $('#attachment-error').textContent = error.message;
  }
}
$('#attachment-input').accept = files.extensions.map(ext => '.'+ext).join(',');
$('#attachment-hint').textContent = `每个文件不超过 200 MB，每篇最多 ${files.maxCount} 个。支持文档、图片、音视频、压缩包及 APK、EXE 等安装包。`;
$('#file-types').textContent = files.extensions.join('、').toUpperCase();
$('#attachment-input').onchange = e => {
  selectFiles(e.target.files);
  e.target.value = '';
};
$('#file-drop').ondragover = e => {
  e.preventDefault();
  $('#file-drop').classList.add('dragging');
};
$('#file-drop').ondragleave = () => $('#file-drop').classList.remove('dragging');
$('#file-drop').ondrop = e => {
  e.preventDefault();
  $('#file-drop').classList.remove('dragging');
  selectFiles(e.dataTransfer.files);
};
$('#attachment-list').onclick = e => {
  const b = e.target.closest('[data-remove-file]');
  if (!b || editorSession.publishing) return;
  const index = Number(b.dataset.removeFile);
  editorSession.attachments.splice(index,1);
  showFiles();
  ($$('[data-remove-file]')[index] || $('#attachment-input')).focus();
};
function attachmentPanel(t) {
  if (!t.attachments?.length) return '';
  const warning = t.attachments.some(item => files.installer(item.name))
    ? '<p class="file-notice">包含安装包。请确认文件来源可靠后再安装。</p>' : '';
  return `<section class="attachments" aria-label="教程附件">
    <h3>${icon('clip')}教程附件</h3>${warning}
    ${t.attachments.map((item,i) => fileRow(item,i,false)).join('')}
    <p class="download-error error" role="alert"></p>
  </section>`;
}
function percent(done,total) {
  return `${Math.floor(100*done/total)}%`;
}
$('#reader-content').onclick = async e => {
  const button = e.target.closest('[data-download-file]');
  if (!button) return;
  const id = currentId;
  const item = readerFiles[button.dataset.downloadFile];
  const alert = $('.download-error');
  alert.textContent = '';
  button.disabled = true;
  button.textContent = '0%';
  try {
    const blob = await cloud.downloadFile(id,item,(done,total) => {
      button.textContent = percent(done,total);
    });
    files.save(blob,item.name);
  } catch (error) {
    alert.textContent = `「${item.name}」${error.message}`;
  } finally {
    button.disabled = false;
    button.innerHTML = `${icon('download')}下载`;
  }
};

let readerOrigin,readerFiles;
$('#reader').addEventListener('close', () => {
  if ($('dialog[open]') || document.activeElement !== document.body) return;
  const button = readerOrigin && $$(`[data-${readerOrigin}]`).find(b => b.dataset[readerOrigin] === currentId);
  (button || $('#library')).focus({preventScroll:true});
});
function readTutorial(id) {
  const t = tutorials.find(t => t.id === id);
  if (!t) return;
  currentId = id;
  readerFiles = t.attachments || [];
  readerOrigin = document.activeElement?.dataset.pick ? 'pick' : 'open';
  $('#edit-btn').hidden = $('#delete-btn').hidden = !admin;
  if (t.status === 'new') {
    put({...t,status:'reading'}).catch(() => toast('学习状态保存失败，请检查浏览器存储'));
  }
  const done = t.status === 'done';
  $('#reader-content').innerHTML = `${categoryTag(t)}<h1 id="reader-title">${esc(t.title)}</h1>
    ${t.summary !== t.title ? `<p class="intro">${esc(t.summary)}</p>` : ''}
    <div class="card-meta">${details(t)}</div>
    ${attachmentPanel(t)}
    ${safeImage(t.cover) ? `<img class="read-cover" src="${esc(t.cover)}" alt="教程封面">` : ''}
    ${t.steps.map((s,i) => `<section class="read-step">
      <h3><span>${String(i+1).padStart(2,'0')}</span>${esc(s.title)}</h3>
      <p>${esc(s.text)}</p>
      ${safeImage(s.image) ? `<img src="${esc(s.image)}" alt="${esc(s.title)}的步骤图片" loading="lazy">` : ''}
    </section>`).join('')}`;
  $('#read-status').textContent = done ? '已学完，随时可以复习。' : '学习中 · 读完后记得标记完成';
  $('#complete-btn').innerHTML = done ? `${icon('refresh')}重新学习` : `${icon('check')}完成学习`;
  $('#reader').showModal();
  $('#reader').scrollTop = 0;
}

function openEditor(t) {
  if (!cloudReady) return toast('尚未连接云端，请刷新重试');
  if (!admin) return $('#login').showModal();
  // Keep the version this edit started from, even if an earlier refresh finishes later.
  editorSession = {original:t,attachments:[...(t?.attachments || [])]};
  cover = t?.cover || '';
  $('#editor-form').reset();
  showFiles();
  $('.file-formats').open = false;
  setPublishing(false);
  $('#editor-title').textContent = t ? '编辑图文教程' : '创建图文教程';
  $('#title').value = t?.title || '';
  $('#summary').value = t?.summary || '';
  $('#category').value = t?.category || '设计创意';
  $('#minutes').value = t?.minutes || 10;
  $('#cover-preview').hidden = !cover;
  if (cover) $('#cover-preview').src = cover;
  else $('#cover-preview').removeAttribute('src');
  $('#steps-editor').replaceChildren();
  (t?.steps || [{}]).forEach(addStep);
  $('#reader').close();
  $('#editor').showModal();
  $('#editor').scrollTop = 0;
}
function imageData(file){return new Promise((resolve,reject)=>{if(!file||!file.type.startsWith('image/'))return reject(Error('请选择图片文件'));if(file.size>10*1024*1024)return reject(Error('图片需小于 10 MB'));const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{const ratio=Math.min(1,1600/Math.max(img.width,img.height));const canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);URL.revokeObjectURL(url);resolve(canvas.toDataURL('image/webp',.86))};img.onerror=()=>{URL.revokeObjectURL(url);reject(Error('无法读取这张图片，请换一张'))};img.src=url})}
async function handleImage(file,callback){pendingImages++;$('#save-btn').disabled=true;try{callback(await imageData(file))}catch(e){toast(e.message)}finally{pendingImages--;$('#save-btn').disabled=!!pendingImages}}
$('#create-btn').onclick=()=>openEditor();$('#empty-create').onclick=()=>openEditor();$('#add-step').onclick=()=>{addStep();$('#steps-editor .step-edit:last-child .step-title').focus()};$$('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close());
$('#cards').onclick=async e=>{const save=e.target.closest('[data-save]'),open=e.target.closest('[data-open]');if(save){const t=tutorials.find(t=>t.id===save.dataset.save);try{await put({...t,saved:!t.saved})}catch{toast('收藏保存失败，请检查浏览器存储')}}else if(open)readTutorial(open.dataset.open)};
function setCoverImage(file) {
  const session = editorSession;
  return handleImage(file, data => {
    if (session !== editorSession) return;
    cover = data;
    $('#cover-preview').src = data;
    $('#cover-preview').hidden = false;
  });
}

$('#cover-input').onchange = event => {
  const file = event.target.files[0];
  if (file) setCoverImage(file);
};

$('#editor').onpaste = event => {
  if (editorSession.publishing) return;
  const image = Array.from(event.clipboardData?.items || [])
    .find(item => item.kind === 'file' && item.type.startsWith('image/'));
  const file = image?.getAsFile();
  if (!file) return;
  event.preventDefault();
  setCoverImage(file);
};

$('#cover-label').onkeydown = event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    $('#cover-input').click();
  }
};
$('#steps-editor').onclick=e=>{const el=e.target.closest('.step-edit');if(e.target.closest('.remove-step')){if($$('.step-edit').length===1)return toast('请至少保留一个学习步骤');el.remove();renumber()}if(e.target.closest('.clear-image')){el.querySelector('.step-image').removeAttribute('src');el.querySelector('.step-image').hidden=true;el.querySelector('.clear-image').hidden=true}};
$('#steps-editor').onchange=e=>{if(e.target.matches('.step-upload')&&e.target.files[0]){const el=e.target.closest('.step-edit');handleImage(e.target.files[0],data=>{el.querySelector('.step-image').src=data;el.querySelector('.step-image').hidden=false;el.querySelector('.clear-image').hidden=false})}};

$('#editor-form').onsubmit = async e => {
  e.preventDefault();
  if (editorSession.publishing) return;
  if (pendingImages) return toast('图片处理中，请稍候');
  const session = editorSession;
  const previous = session.original;
  const title = $('#title').value.trim();
  const summary = $('#summary').value.trim();
  const steps = $$('.step-edit').map(el => ({
    title:el.querySelector('.step-title').value.trim(),
    text:el.querySelector('.step-text').value.trim(),
    image:safeImage(el.querySelector('.step-image').getAttribute('src'))
  }));
  if (!title || !summary || steps.some(s => !s.title || !s.text)) return toast('请填写名称、介绍和每一步的内容');
  const t = {
    ...previous, id:previous?.id || crypto.randomUUID(), title, summary, category:$('#category').value,
    minutes:Number($('#minutes').value), cover, steps, attachments:session.attachments, mine:true, createdAt:previous?.createdAt || Date.now()
  };
  setPublishing(true);
  try {
    await publishTutorial(t,session);
    if (editorSession === session) $('#editor').close();
    toast('已发布，所有访客刷新后都能看到');
  } catch (error) {
    toast('发布失败：'+error.message);
  } finally {
    if (editorSession === session) setPublishing(false);
  }
};
function setPublishing(busy) {
  editorSession.publishing = busy;
  $$('#editor-form > :not(.modal-head)').forEach(el => el.inert = busy);
  $('#save-btn').disabled = busy || !!pendingImages;
  $('#save-btn').innerHTML = busy ? '发布中…' : `保存并公开发布 ${icon('arrow')}`;
}
$('#edit-btn').onclick = () => {
  const t = tutorials.find(t => t.id === currentId);
  if (!t) return toast('教程已被删除，请返回教程库');
  openEditor(t);
};
$('#delete-btn').onclick = async () => {
  if (!admin) return toast('请先使用管理员账号登录');
  const t = tutorials.find(t => t.id === currentId);
  if (!t) return toast('教程已被删除，请返回教程库');
  if (!confirm(`确定删除「${t.title}」？此操作无法撤销。`)) return;
  $('#delete-btn').disabled = true;
  try {
    await cloud.remove(t);
    libraryRevision++;
    tutorials = tutorials.filter(x => x.id !== t.id);
    if (currentId === t.id) $('#reader').close();
    updateAccess();
    render();
    if (db) try { await transaction('readwrite',store => store.delete(t.id)); } catch {}
    toast('教程已从云端删除');
  } catch (error) {
    toast('删除失败：'+error.message);
  } finally {
    $('#delete-btn').disabled = false;
  }
};
$('#complete-btn').onclick = async () => {
  const t = tutorials.find(t => t.id === currentId);
  if (!t) return toast('教程已被删除，请返回教程库');
  try {
    await put({...t,status:t.status === 'done' ? 'reading' : 'done'});
    if (currentId === t.id) $('#reader').close();
    toast(t.status === 'done' ? '已重新开始学习' : '已完成学习，可以在学习足迹里复习');
  } catch {
    toast('状态保存失败，请稍后重试');
  }
};
let exporting = false;
$('#export-btn').onclick=async()=>{
  exporting = true;
  const button=$('#export-btn');button.disabled=true;button.textContent='正在导出…';
  try{
    const items=JSON.parse(JSON.stringify(tutorials));
    async function embed(value){if(!cloud.isPublicImage(value))return value;const r=await fetch(value);if(!r.ok)throw Error('图片读取失败，请稍后重试');const blob=await r.blob();return await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(blob);});}
    for(const t of items){t.cover=await embed(t.cover);for(const s of t.steps)s.image=await embed(s.image);delete t.remoteVersion;}
    const {blob,ext} = await files.backup(items,cloud.downloadFile);
    files.save(blob,`bazhahei教程备份-${new Date().toISOString().slice(0,10)}.${ext}`);
    toast(ext === 'json' ? '教程和图片已导出' : '教程、图片与附件已打包为 .shizhi 备份');
  }catch(error){toast('导出失败：'+error.message);}finally{exporting=false;button.textContent='导出备份';updateAccess();}
};
$('#import-btn').onclick=()=>{if(!admin)return toast('请先使用管理员账号登录');$('#import-file').click();};
function validateImport(data){if(data?.format!=='shizhi-v1'||!Array.isArray(data.tutorials)||data.tutorials.length>500)throw Error('请选择有效的bazhahei教程备份（最多 500 篇）');return data.tutorials.map(t=>{if(!t||typeof t.title!=='string'||!t.title.trim()||t.title.length>80||typeof t.summary!=='string'||t.summary.length>300||!Array.isArray(t.steps)||!t.steps.length||t.steps.length>100||t.steps.some(s=>!s||typeof s.title!=='string'||!s.title.trim()||s.title.length>100||typeof s.text!=='string'||!s.text.trim()||s.text.length>20000))throw Error('备份中的教程格式不完整');return{id:crypto.randomUUID(),title:t.title,summary:t.summary,category:['设计创意','效率办公','编程技术','生活技能','其他'].includes(t.category)?t.category:'其他',minutes:Math.min(999,Math.max(1,Number(t.minutes)||10)),cover:safeImage(t.cover),steps:t.steps.map(s=>({title:s.title,text:s.text,image:safeImage(s.image)})),createdAt:Date.now(),mine:true,saved:!!t.saved,status:['reading','done'].includes(t.status)?t.status:'new',art:2}})}
$('#import-file').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  const button=$('#import-btn');button.disabled=true;
  try{
    if(!admin)throw Error('请先登录管理员账号');
    const incoming=await files.restore(file,validateImport);
    if(!incoming.length)return toast('备份中没有教程');
    const count=incoming.reduce((sum,t) => sum+t.attachments.length,0);
    if(!confirm(`将向所有访客发布 ${incoming.length} 篇教程和 ${count} 个附件。请确认备份来源可靠，是否继续？`))return;
    await cloud.publishMany(incoming);
    await refreshLibrary();toast(`已向所有访客发布 ${incoming.length} 篇教程`);
  }catch(error){toast(error instanceof SyntaxError?'请选择有效的 JSON 或 .shizhi 备份':'导入失败：'+error.message);}
  finally{e.target.value='';button.disabled=false;}
};

function updateAccess() {
  ['#create-btn','#edit-btn','#delete-btn','#import-btn','#seed-btn','#legacy-btn'].forEach(s => {
    $(s).hidden = !admin || !cloudReady;
  });
  $('#export-btn').disabled = !cloudReady || !tutorials.length || exporting;
  $('#auth-btn span').textContent = admin ? '退出管理' : '管理员登录';
  $('[data-view="mine"]').hidden = !admin;
  if (!admin && view === 'mine') view = 'all';
}
function connectionStatus(message,isError=false) {
  $('#cloud-status').textContent = message;
  $('#cloud-status').classList.toggle('error', isError);
}
function temporaryProgress() {
  db = null;
  $('#storage-note').textContent = '本次访问有效';
  toast('浏览器存储不可用，收藏和进度仅在本次访问中保留');
}
async function refreshLibrary() {
  if (syncing) return;
  syncing = true;
  $('#refresh-btn').disabled = true;
  $('#cards').setAttribute('aria-busy','true');
  try {
    if (!cloudReady) connectionStatus('正在加载教程…');
    const revision = libraryRevision;
    const remote = await cloud.list();
    if (revision !== libraryRevision) return false;
    // The regular background sync should not replace focused controls or reload unchanged covers.
    const changed = !cloudReady || tutorials.length !== remote.length || remote.some((t,i) =>
      t.id !== tutorials[i].id || t.remoteVersion !== tutorials[i].remoteVersion || tutorials[i].mine !== admin);
    if (changed) {
      let stored = [];
      if (db) {
        try {
          stored = await transaction('readonly',(store,set) => {
            const r = store.getAll();
            r.onsuccess = () => set(r.result);
          });
        } catch { temporaryProgress(); }
      }
      if (revision !== libraryRevision) return false;
      const meta = new Map(stored.map(t => [t.id,t]));
      tutorials.forEach(t => meta.set(t.id,localMeta(t)));
      tutorials = remote.map(t => ({
        ...t,saved:!!meta.get(t.id)?.saved,status:meta.get(t.id)?.status || 'new',mine:admin
      }));
      cloudReady = true;
      render();
    }
    updateAccess();
    connectionStatus('已同步 · '+new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}));
    return true;
  } catch (error) {
    connectionStatus(cloudReady ? '同步失败，已保留当前教程，请刷新重试。' : '暂时无法加载公开教程，请刷新重试。',true);
    return false;
  } finally {
    syncing = false;
    $('#refresh-btn').disabled = false;
    $('#cards').setAttribute('aria-busy','false');
  }
}
$('#auth-btn').onclick=async()=>{
  if(!cloud.enabled)return toast('管理员需要先在 config.js 中连接云端项目');
  if(!admin){$('#login').showModal();return;}
  try{await cloud.logout();admin=false;tutorials.forEach(t=>t.mine=false);$('#editor').close();updateAccess();render();toast('已退出管理');}catch(error){toast(error.message);}
};
$('#login-form').onsubmit=async e=>{
  e.preventDefault();$('#login-submit').disabled=true;$('#login-error').textContent='';
  try{await cloud.login($('#admin-email').value.trim(),$('#admin-password').value);admin=true;tutorials.forEach(t=>t.mine=true);updateAccess();render();$('#admin-password').value='';$('#login').close();await refreshLibrary();toast('已进入管理模式');}
  catch(error){$('#login-error').textContent=error.message;}
  finally{$('#login-submit').disabled=false;}
};
$('#refresh-btn').onclick=refreshLibrary;
$('#seed-btn').onclick=async()=>{
  if(!confirm('向所有访客发布 6 篇示例教程？'))return;
  $('#seed-btn').disabled=true;
  try{await cloud.publishMany(seed.map(t=>({...t,id:crypto.randomUUID()})));await refreshLibrary();toast('示例教程已发布');}
  catch(error){toast(error.message);}finally{$('#seed-btn').disabled=false;}
};
$('#legacy-btn').onclick=async()=>{
  $('#legacy-btn').disabled=true;
  try{
    if(!admin)throw Error('请先登录管理员账号');
    const legacy=await new Promise((resolve,reject)=>{const request=indexedDB.open('shizhi-learning');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});
    let old=[];
    try{if(legacy.objectStoreNames.contains('tutorials'))old=await new Promise((resolve,reject)=>{const r=legacy.transaction('tutorials').objectStore('tutorials').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});}finally{legacy.close();}
    const items=validateImport({format:'shizhi-v1',tutorials:old.filter(t=>t.mine)});
    if(!items.length)return toast('当前浏览器没有旧版创作，也可以使用「导入并发布」上传备份');
    if(!confirm(`将当前浏览器的 ${items.length} 篇旧版创作发布给所有访客？`))return;
    await cloud.publishMany(items);await refreshLibrary();toast('本机旧教程已发布');
  }catch(error){toast('发布旧教程失败：'+error.message);}finally{$('#legacy-btn').disabled=false;}
};
async function init(){
  updateAccess();
  try{db=await openDB();}catch{temporaryProgress();}
  if(!cloud.enabled){connectionStatus('云端尚未连接：请管理员先完成部署包中的连接步骤。',true);$('#cards').setAttribute('aria-busy','false');$('#empty').hidden=true;return;}
  try{admin=await cloud.isAdmin();}catch(error){connectionStatus(error.message,true);}
  await refreshLibrary();
  setInterval(()=>{if(!document.hidden&&!$$('dialog[open]').length)refreshLibrary();},45000);
}
init();
