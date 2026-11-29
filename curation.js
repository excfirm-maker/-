(() => {
  const normalize = s => String(s || '').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const match = (row, state) => (!state.use || row.category === state.use) && (state.image !== 'cg' || !!row.cg) && (state.image !== 'photo' || row.primary !== 'cg') && normalize(state.q).split(/\s+/).filter(Boolean).every(word => normalize(row.search || row.title).includes(word));
  const order = (rows, mode) => rows.slice().sort((a,b) => mode === 'newest' ? ((Number(b.year)||-1)-(Number(a.year)||-1) || a.index-b.index) : mode === 'name' ? a.title.localeCompare(b.title) : a.index-b.index);
  globalThis.ExcfirmCuration = {normalize, match, order};
  if (typeof document === 'undefined') return;
  const grid=document.querySelector('[data-project-archive]'); if(!grid)return;
  const cards=Array.from(grid.querySelectorAll('.archive-card'));
  const rows=cards.map((card,index)=>({card,index,title:card.dataset.title,search:card.dataset.search,category:card.dataset.category,year:card.dataset.year,cg:card.dataset.cg,primary:card.dataset.primaryImage||'photo'}));
  const form=document.querySelector('.curation-controls'),q=document.querySelector('#project-search'),use=document.querySelector('#project-use'),image=document.querySelector('#project-image'),sort=document.querySelector('#project-order'),clear=form.querySelector('[data-clear]'),status=document.querySelector('[data-result-count]'),more=document.querySelector('[data-load-more]');
  let limit=24;
  rows.forEach(({card})=>{const img=card.querySelector('img');card._photo={src:img.getAttribute('src'),srcset:img.getAttribute('srcset'),alt:img.alt};});
  function state(){return {q:q.value,use:use.value,image:image.value};}
  function render(reveal=false){
    let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch(_){}
    const target=rows.find(x=>x.card.id===id);
    if(reveal&&target&&!match(target,state())){q.value='';use.value='';image.value='';}
    const sorted=order(rows,sort.value),filtered=sorted.filter(x=>match(x,state()));
    if(reveal&&target)limit=Math.max(limit,filtered.indexOf(target)+1);
    const visible=new Set(filtered.slice(0,limit));
    sorted.forEach(row=>{const card=row.card,img=card.querySelector('img'),label=card.querySelector('[data-image-label]'),cgView=(image.value==='cg'||row.primary==='cg')&&row.cg;
      card.hidden=!visible.has(row);grid.appendChild(card);
      img.src=cgView?row.cg:card._photo.src;img.alt=cgView?row.title+' — Design rendering. '+card.dataset.cgCaption:card._photo.alt;
      if(cgView)img.removeAttribute('srcset');else if(card._photo.srcset)img.setAttribute('srcset',card._photo.srcset);
      if(label)label.textContent=cgView?'Design rendering'+(card.dataset.cgCaption?' / '+card.dataset.cgCaption:''):'Photography';
    });
    const shown=Math.min(limit,filtered.length);status.textContent=filtered.length?`${shown} of ${filtered.length} projects shown`:'No matching projects. Try another name, use or image type.';
    more.hidden=shown>=filtered.length;more.textContent=`Show ${Math.min(24,filtered.length-shown)} more projects`;clear.hidden=!q.value&&!use.value&&!image.value&&sort.value==='editorial';
    if(reveal&&target&&!target.card.hidden)target.card.scrollIntoView({block:'start'});
  }
  [q,use,image,sort].forEach(el=>el.addEventListener(el===q?'input':'change',()=>{limit=24;render();}));
  clear.addEventListener('click',()=>{q.value='';use.value='';image.value='';sort.value='editorial';limit=24;render();q.focus();});
  more.addEventListener('click',event=>{const old=cards.filter(x=>!x.hidden).length;limit+=24;render();if(event.detail===0){const next=Array.from(grid.querySelectorAll('.archive-card')).filter(x=>!x.hidden)[old];if(next)next.focus();}});
  window.addEventListener('hashchange',()=>render(true));window.addEventListener('pageshow',()=>render(true));form.hidden=false;render(true);
})();
