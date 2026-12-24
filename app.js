(function(){'use strict';
var $=function(i){return document.getElementById(i)},DEMO=!!window.DEMO;
var sb=null,me=null,meu='',rows={},pronto=false,chan=null,modo='in',recup=false,filtro={},chave=null,docs=null,cofre=null,abriu=0;
var I={h:'<path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20z"/>',e:'<path d="M4 20l1-4L16 5l3 3L8 19z"/>',b:'<path d="M15 5l-7 7 7 7"/>',d:'<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 5.400-1.600 6 0M15 10h3M15 14h3"/>',x:'<path d="M5 12h14M13 6l6 6-6 6"/>'};
function ic(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+I[k]+'</svg>'}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function br(s){return esc(s).replace(/\n/g,'<br>')}
function uid(){var a=crypto.getRandomValues(new Uint8Array(12));return Array.from(a,function(b){return b.toString(16).padStart(2,'0')}).join('')}
function low(s){return String(s||'').trim().toLowerCase()}
var tt;function toast(m){$('toast').textContent=m;$('toast').classList.add('on');clearTimeout(tt);tt=setTimeout(function(){$('toast').classList.remove('on')},3000)}
function run(q){return Promise.resolve(q).then(function(r){if(r&&r.error)throw r.error;return r?r.data:null})}
function net(e){return navigator.onLine===false||/fetch|network|load failed/i.test(String(e&&(e.message||e)))}
function falha(e){toast(net(e)?'Sem rede. Não ficou guardado.':'Não foi possível guardar. Tenta outra vez.');if(net(e))$('off').hidden=false;try{console.warn(e)}catch(x){}}
function ck(){return 'travel.cache.'+(me?me.id:'')}
function cache(){if(DEMO)return;try{localStorage.setItem(ck(),JSON.stringify({r:rows,n:meu}))}catch(e){}}
/* ---- dados ---- */
var gen=0;
function carregar(){if(DEMO)return Promise.resolve();var g=gen;return run(sb.from('travel_items').select('id,dest,kind,data,by_name')).then(function(d){if(g!==gen)return logo();rows={};(d||[]).forEach(function(r){rows[r.id]=r});pronto=true;$('off').hidden=true;cache();render()})}
var lt;function logo(){clearTimeout(lt);lt=setTimeout(function(){if(me&&!DEMO)carregar().catch(function(e){if(net(e))$('off').hidden=false})},300)}
function guardar(id,dest,kind,data){var r={id:id,dest:dest,kind:kind,data:data,by_name:meu};gen++;return (DEMO?Promise.resolve():run(sb.from('travel_items').upsert(r))).then(function(){gen++;rows[id]=r;cache();render()},function(e){gen++;throw e})}
function apagar(id){gen++;return (DEMO?Promise.resolve():run(sb.from('travel_items').delete().eq('id',id))).then(function(){gen++;delete rows[id];cache();render()},function(e){gen++;throw e})}
function lista(kind,dest){return Object.keys(rows).map(function(k){return rows[k]}).filter(function(r){return r.kind===kind&&(!dest||r.dest===dest)})}
function destinos(){var m={},o=[];DESTINOS.forEach(function(d){m[d.id]=Object.assign({},d);o.push(d.id)});lista('dest').forEach(function(r){if(!m[r.dest])o.push(r.dest);m[r.dest]=Object.assign({id:r.dest,cor:'#3f4f8c',nativo:''},m[r.dest]||{},r.data)});return o.map(function(i){return m[i]}).filter(function(d){return !d.fora})}
function destino(id){return destinos().find(function(d){return d.id===id})}
/* ---- fotografias ---- */
function src(k,w){var n=FOTOS[k].u;return 'https://thumb.wikimedia.org/wikipedia/commons/thumb/'+n+'/'+w+'px-'+n.split('/')[2]}
function img(k,w,alt,ja){var f=FOTOS[k];return '<img src="'+esc(src(k,w))+'" alt="'+esc(alt===undefined?f.x:alt)+'"'+(ja?' fetchpriority="high"':' loading="lazy"')+(f.p?' style="object-position:'+f.p+'"':'')+' onerror="this.remove()">'}
function fotosDe(id){return Object.keys(FOTOS).filter(function(k){return FOTOS[k].v===id}).concat(CARTAO_FOTO[id]||[])}
function fotosDest(id){return Object.keys(FOTOS).filter(function(k){var c=FOTOS[k].c;return id==='china'?!!CIDADES[c]:c==='@'+id})}
function tam(n){var v=Math.min(35,88/(n.length*.46));return '--t:min('+v.toFixed(1)+'vw,'+Math.round(v*6.6)+'px)'}
function cidade(x){return Object.keys(CIDADES).find(function(c){return String(x||'').indexOf(c)>-1})}
/* ---- vistas ---- */
function rota(){var h=location.hash.replace(/^#\/?/,'').split('/');return h[0]==='d'&&destino(h[1])?{v:'d',d:destino(h[1]),s:SECCOES.some(function(x){return x[0]===h[2]})?h[2]:'imagens'}:h[0]==='docs'?{v:'docs'}:{v:'home'}}
function render(){if(!me||$('app').hidden)return;var r=rota();if(r.v==='d')vDest(r.d,r.s);else if(r.v==='docs')vDocs();else vHome()}
function topo(t,sub,cor,nat,esq,dir,foto){return '<header class="capa'+(foto||cor?'':' lisa')+'" style="--h:'+esc(cor||'')+'">'+(foto?img(foto,1280,'',true):'')+'<div class="wrap bar">'+(esq||'<span></span>')+(dir||'')+'</div><div class="wrap"><h1 class="nome" style="'+tam(t)+'">'+esc(t)+'</h1>'+(sub||nat?'<p class="sub">'+(nat?'<b>'+esc(nat)+'</b>':'')+'<span>'+esc(sub)+'</span></p>':'')+'</div></header>'}
function vHome(){cores({cor:'#c4161c',cor2:'#ffc42e'});var p=$('view').querySelector('.posts'),sx=p?p.scrollLeft:0;
 $('view').innerHTML='<header class="ini"><div class="wrap bar"><h1 class="nome">Travel</h1><button class="lk" data-a="conta">Conta</button></div></header><div class="posts">'
 +destinos().map(function(d,i){return '<button class="post" style="--h:'+esc(d.cor)+';--a2:'+esc(d.cor2||'#ffc42e')+'" data-go="d/'+esc(d.id)+'/imagens">'+(FOTOS[d.capa]?img(d.capa,960,'',i<2):'')+'<div><b class="nome" style="'+tam(d.nome.length<6?d.nome+'  ':d.nome).replace(/([\d.]+)vw,(\d+)px/,function(_,a,b){return (a*.82).toFixed(1)+'vw,'+Math.round(b*.52)+'px'})+'">'+esc(d.nome)+'</b><span class="q">'+esc(d.quando||'Por decidir')+'</span>'+(GUIAS[d.id]?'':'<span class="g">Guia por fazer</span>')+'</div></button>'}).join('')
 +'</div><main class="wrap"><button class="btn" data-a="novoDest">Juntar um destino</button><button class="cofre" data-go="docs">'+ic('d')+'<span><b>Os nossos documentos</b>Cartão de cidadão e passaporte, fechados com um código só vosso</span></button></main>';
 $('view').querySelector('.posts').scrollLeft=sx}
function cores(d){var s=document.documentElement.style;s.setProperty('--act',d.cor);s.setProperty('--act2',d.cor2||'#ffc42e')}
function favs(id){return lista('fav').filter(function(f){return f.data.b===id})}
var cidAct='';
function cartao(c,s,d){var o=rows['ov:'+d.id+':'+c.id],v=o?Object.assign({},c,o.data):c;if(v.fora)return '';
 var vis=s==='visitar',f=vis?favs(c.id):[],eu=f.some(function(x){return x.by_name===meu}),cid=s==='roteiro'?cidade(c.m):cidAct,cc=cid&&CIDADES[cid],fs=s==='roteiro'?(cc?[cc.f]:[]):fotosDe(c.id),hist=s==='historia';
 var cor=vis?'<button class="ic'+(eu?' on':'')+'" data-fav="'+esc(c.id)+'" aria-pressed="'+eu+'" aria-label="Quero ir: '+esc(v.x)+'">'+ic('h')+'</button>':'';
 var gal=fs.length?'<div class="fb"><div class="fx">'+fs.map(function(k){return '<button data-foto="'+k+'" data-gr="'+fs.join(',')+'" aria-label="Ver fotografia: '+esc(FOTOS[k].x)+'">'+img(k,960)+'</button>'}).join('')+'</div>'+(vis?'<span class="tag">'+esc(v.g)+'</span>'+cor:'')+(fs.length>1?'<span class="n">'+fs.length+' fotografias</span>':'')+'</div>':'';
 var dias=s==='roteiro'&&/^Dia \d+:/.test(v.b),corpo=dias?'<ol class="dias">'+v.b.split('\n').map(function(l){var m=/^Dia (\d+): ?(.*)$/.exec(l);return m?'<li><b><span style="position:absolute;clip-path:inset(50%)">Dia </span>'+m[1]+'</b><span>'+esc(m[2].charAt(0).toUpperCase()+m[2].slice(1))+'</span></li>':'<li><b></b><span>'+esc(l)+'</span></li>'}).join('')+'</ol>':'<p>'+br(v.b)+'</p>';
 return '<article class="'+(hist?'hist':'card'+(gal?'':' txt')+(/^Onde/.test(v.m||'')?' onde':''))+'" id="k-'+esc(c.id)+'"'+(cc?' style="--c:'+cc.c+'"':'')+'>'+(hist?'':gal)+'<div class="ct"><div>'+(!vis&&v.m?'<div class="tag">'+esc(v.m).replace(' · ',', ')+'</div>':'')+(vis&&!gal?'<div class="tag">'+esc(v.g)+'</div>':'')+'<h3>'+esc(v.x)+'</h3></div><div class="acts">'+(gal?'':cor)
 +'<button class="ic" data-ed="'+esc(c.id)+'" aria-label="Alterar '+esc(v.x)+'">'+ic('e')+'</button></div></div>'
 +(vis&&v.m?'<div class="m">'+esc(v.m).replace(/ · /g,', ')+'</div>':'')+corpo+(hist?gal:'')
 +(f.length?'<div class="m eu">Quer ir: '+f.map(function(x){return esc(x.by_name)}).join(' e ')+'</div>':'')+(o?'<div class="m">Alterado por '+esc(o.by_name)+'</div>':'')+'</article>'}
function num(n){return n.toLocaleString('pt-PT',{maximumFractionDigits:2})}
function facto(r){return '<div><dt>'+esc(r[0])+'</dt><dd>'+esc(r[1])+(r[2]?'<small>'+esc(r[2])+'</small>':'')+'</dd></div>'}
function cabeca(c,s){var z=CIDADES[c];return '<div class="cid" style="--c:'+z.c+'"><h2>'+esc(c)+'</h2><span lang="zh" aria-hidden="true">'+z.n+'</span>'+(s?'<p>'+esc(s)+'</p>':'')+'</div>'}
function bloco(b,s,d){switch(b.t){
 case 'h':cidAct=CIDADES[b.x]?b.x:'';return cidAct?cabeca(b.x,b.s):'<h2 class="sec">'+esc(b.x.replace(' · ',', '))+'</h2>';
 case 'p':return '<p class="lead">'+esc(b.x)+'</p>';
 case 'c':return cartao(b,s,d);
 case 'facts':var a=b.r[0][0]==='Território'?4:0;return (a?'<dl class="azul">'+b.r.slice(0,a).map(facto).join('')+'</dl>':'')+'<dl class="facts">'+b.r.slice(a).map(facto).join('')+'</dl>';
 case 'ano':return '<div class="ano">'+['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'].map(function(m,i){return '<span class="k'+b.m[i]+'">'+m+'</span>'}).join('')+'</div><div class="leg"><span><i class="k2"></i>Boa altura</span><span><i class="k0"></i>Calor e chuva</span><span><i class="k3"></i>Muito frio</span></div>';
 case 'bars':var mx=Math.max.apply(null,b.r.map(function(r){return r[1]}));return '<div class="card bars"><h3>'+esc(b.x)+'</h3><div class="m">'+esc(b.s)+'</div>'+b.r.map(function(r){return '<div class="b'+(r[2]?' me':'')+'"><div class="l"><span>'+esc(r[0])+'</span><b>'+esc(r[3]||num(r[1]))+'</b></div><div class="t"><i style="width:'+(r[1]/mx*100)+'%"></i></div></div>'}).join('')+'</div>';
 case 'tbl':return '<div class="tbl"><table><thead><tr>'+b.h.map(function(x){return '<th>'+esc(x)+'</th>'}).join('')+'</tr></thead><tbody>'+b.r.map(function(r){return '<tr>'+r.map(function(x){return '<td>'+esc(x)+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>';
 case 'phr':return '<div>'+b.r.map(function(r){return '<div class="phr"><div><b>'+esc(r[0])+'</b><div class="p">'+esc(r[1])+'</div></div><div class="z" lang="zh">'+esc(r[2])+'</div></div>'}).join('')+'</div>';
 case 'src':return '<details><summary>Fontes, vistas em dezembro de 2026</summary>'+b.r.map(function(r){return '<a href="'+esc(r[1])+'" target="_blank" rel="noopener">'+esc(r[0])+'</a>'}).join('')+'</details>'}return ''}
/* galeria: por cidade, só o que o guia sugere */
function mosaico(ks,todas){var resto=ks.length%2,h='';
 return '<div class="mos">'+ks.map(function(k,i){return '<button class="'+(i===0&&resto?'w':'')+'" data-foto="'+k+'" data-gr="'+todas+'">'+img(k,i===0?960:500,'')+'<i>'+esc(FOTOS[k].x)+'</i></button>'}).join('')+'</div>'}
function vImagens(d){var ks=fotosDest(d.id),t=ks.join(',');if(!ks.length)return '<div class="empty">Ainda não há fotografias deste destino.</div>';
 if(d.id!=='china')return mosaico(ks,t);
 return Object.keys(CIDADES).map(function(c){var l=ks.filter(function(k){return FOTOS[k].c===c&&FOTOS[k].v[0]!=='f'});return '<section style="--c:'+CIDADES[c].c+'">'+cabeca(c)+mosaico(l,t)+'</section>'}).join('')
 +'<h2 class="sec">À mesa</h2>'+mosaico(ks.filter(function(k){return FOTOS[k].v[0]==='f'}),t)}
/* mapa com a rota do roteiro escolhido */
function vMapa(id,q){var m=MAPAS[id];if(!m)return '';var r=m.r[q],desv={Xangai:[26,-34],Hangzhou:[34,34]},pt=r.map(function(c){return m.c[c]}),l='M'+pt[0];
 for(var i=1;i<pt.length;i++){var a=pt[i-1],b=pt[i],dx=b[0]-a[0],dy=b[1]-a[1];l+='Q'+((a[0]+b[0])/2-dy*.16).toFixed(1)+','+((a[1]+b[1])/2+dx*.16).toFixed(1)+' '+b}
 return '<div class="mapa" style="--r:'+m.w+'/'+m.h+'" role="img" aria-label="Rota: '+esc(r.join(', '))+'"><svg viewBox="0 0 '+m.w+' '+m.h+'"><path d="'+m.d+'" fill="#ffe08a"/><path d="'+l+'" fill="none" stroke="#c4161c" stroke-width="4" stroke-linecap="round" stroke-dasharray="1 8"/>'
 +r.map(function(c){var p=m.c[c],o=desv[c];return (o?'<path d="M'+p+'l'+o+'" stroke="#fff" stroke-width="2"/>':'')+'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="#c4161c" stroke="#fff" stroke-width="2"/>'}).join('')+'</svg>'
 +r.map(function(c){var p=m.c[c],o=desv[c]||[0,0],z=CIDADES[c];return '<div class="no" style="--c:'+z.c+';left:'+((p[0]+o[0])/m.w*100)+'%;top:'+((p[1]+o[1])/m.h*100)+'%">'+img(z.f,330,'')+'<b>'+esc(c)+'</b></div>'}).join('')+'</div>'}
function vDest(d,s){var ini=$('view').querySelector('nav .wrap'),sx=ini?ini.scrollLeft:0;cores(d);cidAct='';
 var g=GUIAS[d.id],l=g?g[s]||[]:[],k=d.id+s,rot=s==='roteiro',f=filtro[k]||(rot?'B':''),h='';
 if(s==='imagens')h+=vImagens(d);
 else if(!g)h+='<div class="empty">Este guia ainda não está feito. Vai ter as mesmas secções da China. Já podem juntar apontamentos.</div>';
 if(g&&s==='visitar')h+='<div class="chips" role="group" aria-label="Filtrar">'+['','Imperial','Tecnologia','Cidade','Natureza','♥'].map(function(x){return '<button class="chip" data-f="'+x+'" aria-pressed="'+(x===f)+'">'+(x===''?'Tudo':x==='♥'?'Os que queremos':x)+'</button>'}).join('')+'</div>';
 if(g&&rot)h+='<div class="tres" role="group" aria-label="Escolher roteiro">'+[['A',9],['B',14],['C',21]].map(function(x){return '<button data-f="'+x[0]+'" aria-pressed="'+(x[0]===f)+'"><span>Roteiro '+x[0]+'</span><b>'+x[1]+'</b><span>dias</span></button>'}).join('')+'</div>'+vMapa(d.id,f);
 var pend='',fim='';l.forEach(function(b){
  if(rot&&b.t==='h')return;
  if(b.t==='h'){pend=bloco(b,s,d);return}
  if(b.t==='c'&&f&&b.g!=='*'&&(f==='♥'?!favs(b.id).length:b.g!==f))return;
  var x=bloco(b,s,d);if(!x)return;if(b.t==='src'){fim+=x;return}if(rot&&b.g==='*'){fim=x+fim;return}h+=pend+x;pend=''});
 if(f==='♥'&&!lista('fav',d.id).length)h+='<div class="empty">Ainda não marcaram nenhum. Toquem no coração de um local.</div>';
 cidAct='';var n=lista('nota',d.id).filter(function(r){return r.data.s===s});h+=fim;
 h+='<h2 class="sec">Os nossos apontamentos</h2>'+n.map(function(r){return '<article class="card txt"><div class="ct"><div><h3>'+esc(r.data.x)+'</h3></div><button class="ic" data-nota="'+esc(r.id)+'" aria-label="Alterar '+esc(r.data.x)+'">'+ic('e')+'</button></div><p>'+br(r.data.b)+'</p><div class="m">'+esc(r.by_name)+'</div></article>'}).join('')+'<button class="btn" data-a="nota">Juntar apontamento</button>';
 if(s==='imagens')h+='<details><summary>Autores das fotografias</summary>'+fotosDest(d.id).map(function(k){var x=FOTOS[k];return '<a href="https://commons.wikimedia.org/wiki/File:'+x.u.split('/')[2]+'" target="_blank" rel="noopener">'+esc(x.x)+'. '+esc(x.a)+', '+esc(x.l)+'</a>'}).join('')+'</details>';
 var capa=(CAPAS[d.id]||{})[s]||d.capa;
 $('view').innerHTML=topo(d.nome,d.quando,d.cor,d.nativo,'<button class="lk" data-go="">'+ic('b')+'Destinos</button>','<button class="lk" data-a="edDest">Alterar</button>',FOTOS[capa]?capa:'')
 +'<nav aria-label="Secções"><div class="wrap">'+SECCOES.map(function(x){return '<button data-go="d/'+esc(d.id)+'/'+x[0]+'" aria-current="'+(x[0]===s)+'">'+x[1]+'</button>'}).join('')+'</div></nav><main class="wrap">'+h+'</main>';
 var nv=$('view').querySelector('nav .wrap');nv.scrollLeft=sx;var c=nv.querySelector('[aria-current=true]');if(c.offsetLeft<nv.scrollLeft||c.offsetLeft+c.offsetWidth>nv.scrollLeft+nv.clientWidth)nv.scrollLeft=c.offsetLeft-60}
/* fotografia em ecrã inteiro: desliza-se para a seguinte */
function verFoto(k,gr){var v=document.createElement('div'),de=document.activeElement;v.className='ver';v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','Fotografias');
 v.innerHTML='<button class="lk">Fechar</button><div class="fila" tabindex="0">'+gr.map(function(x){var f=FOTOS[x];return '<figure>'+img(x,1280)+'<figcaption><b>'+esc(f.x)+'</b><small>Fotografia: '+esc(f.a)+', '+esc(f.l)+', Wikimedia Commons</small>'+(/^[vf]\d/.test(f.v)?'<button class="ir" data-ir="'+f.v+'">Ler no guia</button>':'')+'</figcaption></figure>'}).join('')+'</div>';
 document.body.appendChild(v);document.body.style.overflow='hidden';var fl=v.querySelector('.fila');fl.scrollLeft=gr.indexOf(k)*fl.clientWidth;v.querySelector('.lk').focus();
 v.fechar=function(){v.remove();document.body.style.overflow='';if(de&&de.focus)de.focus({preventScroll:true})};
 v.onclick=function(e){var b=e.target.closest('button');if(!b)return;v.fechar();if(b.dataset.ir){var r=rota(),s=b.dataset.ir[0]==='v'?'visitar':'comida';filtro[r.d.id+s]='';if(r.s!==s){history.pushState(null,'','#/d/'+r.d.id+'/'+s);rAnt='d'+r.d.id+s}render();var a=$('k-'+b.dataset.ir);if(a)a.scrollIntoView()}}}
/* ---- folha de edição ---- */
var volta=null;
function folha(html,ok){volta=document.activeElement;$('sheet').innerHTML='<form>'+html+'<button type="button" class="btn" data-fechar>Cancelar</button></form>';$('sheet').hidden=$('scrim').hidden=false;document.body.style.overflow='hidden';$('sheet').scrollTop=0;
 $('sheet').querySelector('form').onsubmit=function(e){e.preventDefault();var b=this.querySelector('.p');if(b.disabled)return;b.disabled=true;Promise.resolve().then(function(){return ok($('sheet'))}).then(function(r){if(r!==false)fechar()}).catch(falha).then(function(){b.disabled=false})};
 var i=$('sheet').querySelector('input,textarea,select');if(i)i.focus()}
function fechar(){$('sheet').hidden=$('scrim').hidden=true;$('sheet').innerHTML='';document.body.style.overflow='';if(volta&&volta.focus)volta.focus()}
$('scrim').onclick=fechar;document.addEventListener('keydown',function(e){if(e.key==='Escape'){var z=document.querySelector('.ver');if(z)return z.fechar();fechar();var v=document.querySelector('.view');if(v)v.remove()}});
$('sheet').addEventListener('click',function(e){if(e.target.closest('[data-fechar]'))fechar()});
function campo(l,id,v,tipo){return '<label>'+l+(tipo==='area'?'<textarea id="'+id+'">'+esc(v)+'</textarea>':'<input id="'+id+'" type="'+(tipo||'text')+'" value="'+esc(v)+'" autocomplete="off">')+'</label>'}
function duas(sel,txt,fn){var b=$('sheet').querySelector(sel);if(!b)return;var a=false;b.onclick=function(){if(!a){a=true;b.textContent=txt;return}b.disabled=true;Promise.resolve(fn()).then(fechar).catch(function(e){b.disabled=false;falha(e)})}}
function preciso(id,m){if($(id).value.trim())return true;toast(m);$(id).focus();return false}
function edCartao(cid){var r=rota(),c=(GUIAS[r.d.id][r.s]||[]).find(function(x){return x.id===cid}),k='ov:'+r.d.id+':'+cid,o=rows[k],v=Object.assign({},c,o?o.data:{});
 folha('<h2>Alterar</h2>'+campo('Título','fx',v.x)+campo('Detalhe','fm',v.m||'')+campo('Texto','fb',v.b,'area')+'<button class="btn p">Guardar</button>'+(o?'<button type="button" class="btn" id="rep">Voltar ao original</button>':'')+'<button type="button" class="btn d" id="tira">Tirar da app</button>',function(){if(!preciso('fx','Falta o título.'))return false;return guardar(k,r.d.id,'ov',{x:$('fx').value.trim(),m:$('fm').value.trim(),b:$('fb').value.trim()})});
 duas('#rep','Toca outra vez para repor o original',function(){return apagar(k)});duas('#tira','Toca outra vez para tirar',function(){return guardar(k,r.d.id,'ov',{fora:true})})}
function edNota(id){var r=rota(),n=id&&rows[id];folha('<h2>'+(n?'Alterar apontamento':'Novo apontamento')+'</h2>'+campo('Título','fx',n?n.data.x:'')+campo('Texto','fb',n?n.data.b:'','area')+'<button class="btn p">Guardar</button>'+(n?'<button type="button" class="btn d" id="tira">Eliminar</button>':''),function(){if(!preciso('fx','Falta o título.'))return false;return guardar(id||'n:'+uid(),r.d.id,'nota',{s:r.s,x:$('fx').value.trim(),b:$('fb').value.trim()})});duas('#tira','Toca outra vez para eliminar',function(){return apagar(id)})}
function edDest(d){var n=!d;folha('<h2>'+(n?'Novo destino':'Alterar destino')+'</h2>'+campo('País ou lugar','fx',n?'':d.nome)+campo('Quando e quantos dias','fm',n?'':d.quando)+'<button class="btn p">Guardar</button>'+(n?'':'<button type="button" class="btn d" id="tira">Tirar da lista</button>'),function(){if(!preciso('fx','Falta o nome.'))return false;var id=n?'x'+uid():d.id;var cs=['#3f4f8c','#6b4a86','#356b45','#8a5420'];return guardar('dest:'+id,id,'dest',Object.assign({},n?{cor:cs[destinos().length%4]}:(rows['dest:'+id]||{data:{}}).data,{nome:$('fx').value.trim(),quando:$('fm').value.trim()}))});
 if(!n)duas('#tira','Toca outra vez para tirar '+d.nome,function(){return guardar('dest:'+d.id,d.id,'dest',Object.assign({},(rows['dest:'+d.id]||{data:{}}).data,{fora:true})).then(function(){location.hash='#/'})})}
/* ---- documentos: cifrados no telemóvel antes de sair ---- */
var te=new TextEncoder(),td=new TextDecoder();
function b64(u){var s='',a=new Uint8Array(u);for(var i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s)}
function un64(s){return Uint8Array.from(atob(s),function(c){return c.charCodeAt(0)})}
function deriva(cod,sal){return crypto.subtle.importKey('raw',te.encode(cod),'PBKDF2',false,['deriveKey']).then(function(k){return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:600000},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])})}
function cifra(k,o){var iv=crypto.getRandomValues(new Uint8Array(12));return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,te.encode(JSON.stringify(o))).then(function(c){return {iv:b64(iv),ct:b64(c)}})}
function abre(k,d){return crypto.subtle.decrypt({name:'AES-GCM',iv:un64(d.iv)},k,un64(d.ct)).then(function(p){return JSON.parse(td.decode(p))})}
function trancar(){chave=null;docs=null;var v=document.querySelector('.view');if(v)v.remove()}
function lerDocs(){return run(sb.from('travel_docs').select('id,data'))}
function vDocs(){cores({cor:'#1d4fb8',cor2:'#ffd84d'});
 var t=topo('Documentos','Só abrem com o vosso código','#1d4fb8','','<button class="lk" data-go="">'+ic('b')+'Destinos</button>',chave?'<button class="lk" data-a="trancar">Fechar cofre</button>':''),h='';
 if(DEMO)h='<div class="empty">Aqui ficam as fotografias do cartão de cidadão e do passaporte, e os dados de cada um. Nesta amostra o cofre está desligado: não ponham aqui documentos.</div>';
 else if(chave){var hoje=new Date();h=['Manuel','Carlota'].map(function(p){var l=(docs||[]).filter(function(x){return x.p===p});return '<h2 class="sec">'+p+'</h2>'+(l.length?l.map(function(x){var v=x.v?new Date(x.v+'T12:00'):null,m=v?(v-hoje)/2629800000:99;return '<article class="card txt"><div class="ct"><h3>'+esc(x.t)+'</h3><button class="ic" data-doc="'+esc(x.id)+'" aria-label="Alterar '+esc(x.t)+' de '+p+'">'+ic('e')+'</button></div>'+(x.n?'<p>Número: <b>'+esc(x.n)+'</b></p>':'')+(v?'<p>Válido até '+v.toLocaleDateString('pt-PT')+'</p>':'')+(m<6?'<p class="err">'+(m<0?'Já passou a validade.':'Faltam menos de 6 meses. Convém renovar antes de viajar.')+'</p>':'')+(x.o?'<p>'+br(x.o)+'</p>':'')+(x.i&&x.i.length?'<div class="imgs">'+x.i.map(function(s,i){return '<button data-ver="'+esc(x.id)+'" data-i="'+i+'" aria-label="Ver imagem '+(i+1)+'"><img alt="" src="'+esc(s)+'"></button>'}).join('')+'</div>':'')+'</article>'}).join(''):'<div class="empty">Ainda sem documentos.</div>')}).join('')+'<button class="btn p" data-a="novoDoc">Juntar documento</button>'}
 else if(cofre===null)h='<div class="empty" id="dl">A abrir…</div>';
 else h='<form class="card txt" id="cf"><h3>'+(cofre?'Escreve o vosso código':'Escolham um código para os dois')+'</h3><p>'+(cofre?'':'Tem de ter pelo menos 10 caracteres. As fotografias e os números são cifrados com ele antes de saírem do telemóvel. Se o esquecerem, ninguém consegue recuperar os documentos.')+'</p>'+campo('Código','c1','','password')+(cofre?'':campo('Repete o código','c2','','password'))+'<p class="err" id="ce" role="alert" hidden></p><button class="btn p">'+(cofre?'Abrir':'Criar cofre')+'</button></form>';
 $('view').innerHTML=t+'<main class="wrap">'+h+'</main>';
 if(DEMO||chave)return;
 if(cofre===null){lerCofre();return}
 $('cf').onsubmit=function(e){e.preventDefault();var c=$('c1').value,b=this.querySelector('.p'),er=function(m){$('ce').textContent=m;$('ce').hidden=false};
  if(!cofre){if(c.length<10)return er('O código tem de ter pelo menos 10 caracteres.');if(c!==$('c2').value)return er('Os dois códigos não são iguais.')}
  b.disabled=true;b.textContent='Um momento…';var sal=cofre?un64(cofre.sal):crypto.getRandomValues(new Uint8Array(16)),k;
  deriva(c,sal).then(function(x){k=x;return cofre?abre(k,cofre).catch(function(){throw {cod:1}}):cifra(k,{ok:1}).then(function(z){return run(sb.from('travel_docs').insert({id:'cofre',data:{sal:b64(sal),iv:z.iv,ct:z.ct}}))})}).then(function(){return lerDocs()}).then(function(l){return Promise.all(l.filter(function(x){return x.id!=='cofre'}).map(function(x){return abre(k,x.data).then(function(o){o.id=x.id;return o})}))}).then(function(l){docs=l;chave=k;abriu=Date.now();vDocs()}).catch(function(e){if(e&&e.cod){er('O código não está certo.');b.disabled=false;b.textContent='Abrir'}else if(e&&e.code==='23505'){cofre=null;toast('O cofre já foi criado no outro telemóvel. Usa esse código.');vDocs()}else{er(net(e)?'Sem rede. O cofre precisa de internet.':'Não foi possível abrir. Tenta outra vez.');b.disabled=false;b.textContent=cofre?'Abrir':'Criar cofre'}})}}
function lerCofre(){run(sb.from('travel_docs').select('data').eq('id','cofre')).then(function(r){cofre=r&&r[0]?r[0].data:false;if(rota().v==='docs')vDocs()}).catch(function(e){var x=$('dl');if(x)x.textContent=net(e)?'Sem rede. O cofre precisa de internet.':'Não foi possível abrir. Volta a tentar.'})}
function foto(f){return new Promise(function(ok,ko){var u=URL.createObjectURL(f),i=new Image();i.onload=function(){var e=Math.min(1,1700/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*e;c.height=i.height*e;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.85))};i.onerror=function(){URL.revokeObjectURL(u);ko({img:1})};i.src=u})}
function edDoc(id){var o=id?docs.find(function(x){return x.id===id}):{p:meu==='Carlota'?'Carlota':'Manuel',t:'Passaporte',i:[]};
 function op(l,v){return l.map(function(x){return '<option'+(x===v?' selected':'')+'>'+x+'</option>'}).join('')}
 folha('<h2>'+(id?'Alterar documento':'Novo documento')+'</h2><label>De quem<select id="dp">'+op(['Manuel','Carlota'],o.p)+'</select></label><label>Documento<select id="dt">'+op(['Passaporte','Cartão de cidadão','Carta de condução','Cartão europeu de saúde','Outro'],o.t)+'</select></label>'+campo('Número','dn',o.n||'')+campo('Válido até','dv',o.v||'','date')+campo('Outros dados','do',o.o||'','area')+'<label>Fotografias (até 3)'+(o.i&&o.i.length?', substituem as atuais':'')+'<input id="df" type="file" accept="image/*" multiple style="display:block;margin-top:8px"></label><button class="btn p">Guardar</button>'+(id?'<button type="button" class="btn d" id="tira">Eliminar</button>':''),function(){
  var fs=Array.from($('df').files).slice(0,3),n={p:$('dp').value,t:$('dt').value,n:$('dn').value.trim(),v:$('dv').value,o:$('do').value.trim()},did=id||'doc:'+uid(),k=chave;if(!k){toast('O cofre fechou-se. Volta a abri-lo.');vDocs();return}
  return Promise.all(fs.map(foto)).then(function(im){n.i=im.length?im:(o.i||[]);return cifra(k,n)}).then(function(c){return run(sb.from('travel_docs').upsert({id:did,data:c}))}).then(function(){n.id=did;docs=(docs||[]).filter(function(x){return x.id!==did}).concat(n);if(chave)vDocs();toast('Documento guardado.')}).catch(function(e){if(e&&e.img){toast('Não consegui ler essa fotografia.');return false}throw e})});
 duas('#tira','Toca outra vez para eliminar',function(){return run(sb.from('travel_docs').delete().eq('id',id)).then(function(){docs=docs.filter(function(x){return x.id!==id});vDocs()})})}
document.addEventListener('visibilitychange',function(){if(document.hidden){abriu=Date.now()}else{if(chave&&Date.now()-abriu>120000){trancar();if($('sheet').hidden===false)fechar();render()}logo()}});
/* ---- toques ---- */
$('view').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var x=b.dataset;
 if(x.foto)return verFoto(x.foto,x.gr.split(','));
 if(x.go!==undefined){location.hash='#/'+x.go;return}
 if(x.f!==undefined){var r=rota();filtro[r.d.id+r.s]=x.f;var y=scrollY;render();scrollTo(0,y);return}
 if(x.fav){var d=rota().d,f=favs(x.fav).find(function(z){return z.by_name===meu});(f?apagar(f.id):guardar('fav:'+d.id+':'+x.fav+':'+(DEMO?'demo':me.id),d.id,'fav',{b:x.fav})).catch(falha);return}
 if(x.ed)return edCartao(x.ed);if(x.nota)return edNota(x.nota);if(x.doc)return edDoc(x.doc);
 if(x.ver){var o=docs.find(function(z){return z.id===x.ver}),v=document.createElement('div');v.className='view';v.innerHTML='<img alt="Documento">';v.firstChild.src=o.i[+x.i];v.onclick=function(){v.remove()};document.body.appendChild(v);return}
 if(x.a==='nota')edNota();else if(x.a==='novoDest')edDest();else if(x.a==='edDest')edDest(rota().d);else if(x.a==='novoDoc')edDoc();else if(x.a==='trancar'){trancar();vDocs()}
 else if(x.a==='conta'){if(DEMO)return toast('Isto é uma amostra, sem conta.');folha('<h2>Conta</h2><p>Entraste como '+esc(meu)+' ('+esc(me.email)+').</p><button class="btn p">Terminar sessão</button>',function(){sair()})}});
var rAnt='';addEventListener('hashchange',function(){if(/access_token|type=/.test(location.hash))return;var r=rota(),k=r.v+(r.d?r.d.id+r.s:'');if(r.v!=='docs')trancar();if(k!==rAnt){rAnt=k;var z=document.querySelector('.ver');if(z)z.fechar();fechar();render();scrollTo(0,0)}});
/* ---- entrada ---- */
function auth(m,info){modo=m;$('app').hidden=true;$('auth').hidden=false;var ent=m==='in'||m==='up';$('at').textContent={in:'Entrar',up:'Criar conta',reset:'Nova palavra-passe',nao:'Sem acesso'}[m];$('ael').hidden=!ent;$('apl').hidden=$('ago').hidden=m==='nao';$('ago').textContent={in:'Entrar',up:'Criar conta',reset:'Guardar'}[m]||'';$('ap').value='';$('ap').autocomplete=m==='in'?'current-password':'new-password';$('amode').hidden=!ent;$('amode').textContent=m==='up'?'Já tenho conta':'Criar conta';$('aforgot').hidden=m!=='in';$('aout').hidden=m!=='nao';$('aerr').hidden=true;$('ainfo').textContent=info||(m==='in'?'O email e a palavra-passe são os mesmos dos Presentes de Natal.':'');$('ainfo').hidden=!$('ainfo').textContent}
function aerr(m){$('aerr').textContent=m;$('aerr').hidden=false}
function amsg(e){var m=String(e&&e.message||'');return /invalid login/i.test(m)?'Email ou palavra-passe errados.':/not confirmed/i.test(m)?'Falta confirmares o email. Abre o link que recebeste.':/already/i.test(m)?'Este email já tem conta. Entra com a tua palavra-passe.':/password/i.test(m)?'Escolhe uma palavra-passe mais forte.':/rate|too many/i.test(m)?'Muitas tentativas. Espera um pouco.':net(e)?'Sem rede.':'Não foi possível. Tenta outra vez.'}
function url(){return location.origin+location.pathname}
$('amode').onclick=function(){auth(modo==='up'?'in':'up')};$('aout').onclick=sair;
$('aforgot').onclick=function(){var m=low($('ae').value);if(!m)return aerr('Escreve primeiro o teu email.');sb.auth.resetPasswordForEmail(m,{redirectTo:url()}).then(function(r){if(r.error)throw r.error;auth('in','Enviámos um link para '+m+'.')}).catch(function(e){aerr(amsg(e))})};
$('af').onsubmit=function(e){e.preventDefault();var m=low($('ae').value),p=$('ap').value,b=$('ago');if(modo!=='reset'&&!/^\S+@\S+\.\S+$/.test(m))return aerr('Escreve um email válido.');if(p.length<6)return aerr('A palavra-passe tem pelo menos 6 caracteres.');b.disabled=true;
 (modo==='in'?sb.auth.signInWithPassword({email:m,password:p}):modo==='up'?sb.auth.signUp({email:m,password:p,options:{emailRedirectTo:url()}}):sb.auth.updateUser({password:p})).then(function(r){if(r.error)throw r.error;if(modo==='up'&&!r.data.session){auth('in','Enviámos um email para '+m+'. Abre o link e depois entra aqui.');return}recup=false;try{history.replaceState(null,'',url())}catch(x){}return entrar(r.data.user)}).catch(function(x){aerr(amsg(x))}).then(function(){b.disabled=false})};
function sair(){if(chan){sb.removeChannel(chan);chan=null}try{localStorage.removeItem(ck())}catch(e){}trancar();cofre=null;me=null;rows={};sb.auth.signOut().catch(function(){}).then(function(){auth('in')})}
function entrar(u){me=u;var c=null;try{c=JSON.parse(localStorage.getItem(ck())||'null')}catch(e){}if(c){rows=c.r||{};meu=c.n||''}
 function mostra(){$('auth').hidden=true;$('app').hidden=false;render()}if(c)mostra();
 return run(sb.from('travel_members').select('email,name')).then(function(l){var x=(l||[]).find(function(y){return low(y.email)===low(u.email)});if(!x){auth('nao','O email '+u.email+' não tem acesso a esta app.');return}meu=x.name;mostra();return carregar().then(function(){if(chan)return;chan=sb.channel('travel').on('postgres_changes',{event:'*',schema:'public',table:'travel_items'},logo).subscribe()})}).catch(function(e){if(!c)auth('in',net(e)?'Sem rede. Liga-te à internet para entrar.':'Não foi possível carregar. Tenta outra vez.');else $('off').hidden=false})}
addEventListener('online',logo);addEventListener('offline',function(){$('off').hidden=false});
if(DEMO){me={id:'demo',email:''};meu='Manuel';$('app').hidden=false;render();return}
if(!window.supabase){auth('in','Não foi possível carregar a app. Volta a abrir.');return}
sb=window.supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'travel-auth'}});
if(/type=recovery/.test(location.hash))recup=true;
sb.auth.onAuthStateChange(function(ev){if(ev==='PASSWORD_RECOVERY'){recup=true;setTimeout(function(){auth('reset')},0)}});
sb.auth.getSession().then(function(r){var s=r.data&&r.data.session;if(recup)return auth('reset');if(/access_token/.test(location.hash))try{history.replaceState(null,'',url())}catch(x){}if(s)entrar(s.user);else auth('in')}).catch(function(){auth('in')});
if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
})();
