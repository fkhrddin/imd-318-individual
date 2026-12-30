// IMD318 personal website scripts
(function(){
var $=function(s,r){return(r||document).querySelector(s)},$$=function(s,r){return[].slice.call((r||document).querySelectorAll(s))};
function save(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function load(k){try{return localStorage.getItem(k)}catch(e){return null}}
var B=document.body;

/* ===== MY PLAYLIST: add more songs by adding a line here (put the file in the media folder) ===== */
var PL=[{t:'Uplifting Corporate',f:'media/track5.mp3'},{t:'Vlog Backing',f:'media/track6.mp3'},{t:'Find Yourself',f:'media/track7.mp3'}];

function toast(m){var d=document.createElement('div');d.className='toast';d.textContent=m;B.appendChild(d);setTimeout(function(){d.remove();},2800);}

// Dark / light mode and text-only mode (both remembered)
var dm=$('#darkmode');
function label(){dm.textContent=B.classList.contains('light')?'Dark mode':'Light mode';}
if(load('theme')==='light')B.classList.add('light');label();
dm.onclick=function(){save('theme',B.classList.toggle('light')?'light':'dark');label();};
if(load('to')==='1')B.classList.add('text-only');
$('#textonly').onclick=function(){save('to',B.classList.toggle('text-only')?'1':'0');};
var bg=$('#burger');
bg.onclick=function(){bg.setAttribute('aria-expanded',$('nav').classList.toggle('open'));};

// Clock, greeting, last-updated date
var ck=$('#clock'),gr=$('#greet');
function tick(){var d=new Date(),h=d.getHours();if(ck)ck.textContent=d.toLocaleTimeString();
  if(gr)gr.textContent=(h<12?'Good morning':h<18?'Good afternoon':'Good evening')+(($('#vn')&&$('#vn').textContent)||'')+'.';}
tick();setInterval(tick,1000);
var up=$('#upd');if(up)up.textContent=new Date(document.lastModified).toLocaleDateString();
var vn=$('#vname');
if(vn){var nm=load('vname');if(nm){vn.value=nm;$('#vn').textContent=', '+nm;}
  vn.oninput=function(){save('vname',vn.value);$('#vn').textContent=vn.value?', '+vn.value:'';};}

// Mouse-follow grid glow
document.addEventListener('mousemove',function(e){B.style.setProperty('--mx',e.clientX+'px');B.style.setProperty('--my',e.clientY+'px');});

// Scroll progress bar and back-to-top
var bar=document.createElement('div');bar.id='bar';B.appendChild(bar);
var tp=document.createElement('button');tp.id='totop';tp.textContent='Top';tp.setAttribute('aria-label','Back to top');B.appendChild(tp);
tp.onclick=function(){window.scrollTo({top:0,behavior:'smooth'});};
window.addEventListener('scroll',function(){var h=document.documentElement,m=h.scrollHeight-h.clientHeight;
  bar.style.width=(m>0?h.scrollTop/m*100:0)+'%';tp.style.display=h.scrollTop>400?'block':'none';});

// Typing effect
var t=$('#typed');
if(t){var w=t.dataset.words.split(','),i=0,c=0,del=false;
  (function type(){var s=w[i];t.textContent=s.slice(0,c);
    if(!del&&c===s.length){del=true;return setTimeout(type,1400);}
    if(del&&c===0){del=false;i=(i+1)%w.length;}
    c+=del?-1:1;setTimeout(type,del?40:90);})();}

// Scroll animations: reveal, counters, skill bars
var io=new IntersectionObserver(function(es){es.forEach(function(e){
  if(!e.isIntersecting)return;var el=e.target;io.unobserve(el);
  if(el.classList.contains('rv'))el.classList.add('in');
  if(el.dataset.v)el.style.setProperty('--v',el.dataset.v);
  if(el.dataset.count){var n=+el.dataset.count,k=0,iv=setInterval(function(){k++;el.textContent=Math.round(n*k/40);if(k>=40)clearInterval(iv);},30);}
});},{threshold:.25});
$$('ul.bars li').forEach(function(li){li.dataset.v=li.style.getPropertyValue('--v').trim();li.style.setProperty('--v','0%');io.observe(li);});
$$('[data-count]').forEach(function(el){io.observe(el);});
$$('.card,.sec>h2,.grid figure').forEach(function(el){el.classList.add('rv');io.observe(el);});

// Greeting button
var nb=$('#notify');if(nb)nb.onclick=function(){toast('Thanks for visiting my website!');};

// Gallery: lightbox, filter
var lb=document.createElement('div');lb.className='lb';lb.hidden=true;lb.innerHTML='<img alt="">';B.appendChild(lb);
function shut(){lb.hidden=true;}
lb.onclick=shut;document.addEventListener('keydown',function(e){if(e.key==='Escape')shut();});
$$('.grid img').forEach(function(im){im.tabIndex=0;im.style.cursor='zoom-in';
  function open(){var l=$('img',lb);l.src=im.src;l.alt=im.alt;lb.hidden=false;}
  im.onclick=open;im.onkeydown=function(e){if(e.key==='Enter')open();};});
$$('#filters button').forEach(function(b){b.onclick=function(){
  $$('.grid figure').forEach(function(f){f.style.display=(b.dataset.f==='all'||f.dataset.cat===b.dataset.f)?'':'none';});};});

// Sitemap search and contact form validation
var q=$('#q');
if(q)q.oninput=function(){$$('#maplist li').forEach(function(li){li.style.display=li.textContent.toLowerCase().indexOf(q.value.toLowerCase())>-1?'':'none';});};
var f=$('#cf');
if(f)f.onsubmit=function(e){var m='';
  if(!f.cn.value.trim())m='Please enter your name.';
  else if(!/^\S+@\S+\.\S+$/.test(f.ce.value))m='Please enter a valid email address.';
  else if(f.cm.value.trim().length<10)m='Message must be at least 10 characters.';
  $('#cerr').textContent=m;if(m)e.preventDefault();};

// ===== My Playlist player =====
var a=new Audio(),idx=+load('pi')||0,box=document.createElement('div');box.id='pl';
if(idx>=PL.length)idx=0;
box.innerHTML='<button id="plt" type="button" aria-label="My playlist" aria-expanded="false">&#9835;</button><div id="plp" hidden><h3>My Playlist</h3><p id="now"></p><div class="ctl"><button id="pv" type="button" aria-label="Previous">&#9198;</button><button id="pp" type="button" aria-label="Play">&#9654;</button><button id="pn" type="button" aria-label="Next">&#9197;</button></div><input id="sk" type="range" min="0" max="100" value="0" aria-label="Seek"><label>Volume <input id="vl" type="range" min="0" max="1" step=".05" value=".6"></label><ol id="pls"></ol></div>';
B.appendChild(box);
function ld(n,play){idx=(n+PL.length)%PL.length;a.src=PL[idx].f;$('#now').textContent=PL[idx].t;save('pi',idx);
  $$('#pls li').forEach(function(l,k){l.className=k===idx?'cur':'';});
  if(play)a.play().catch(function(){toast('Audio file not found: '+PL[idx].f);});}
PL.forEach(function(s,n){var l=document.createElement('li');l.textContent=(n+1)+'. '+s.t;l.onclick=function(){ld(n,true);};$('#pls').appendChild(l);});
ld(idx,false);a.volume=.6;
var t0=+load('pt');if(t0)a.addEventListener('loadedmetadata',function r(){a.currentTime=t0;a.removeEventListener('loadedmetadata',r);});
$('#plt').onclick=function(){var p=$('#plp');p.hidden=!p.hidden;this.setAttribute('aria-expanded',!p.hidden);};
$('#pp').onclick=function(){if(a.paused)a.play();else a.pause();};
$('#pn').onclick=function(){ld(idx+1,true);};$('#pv').onclick=function(){ld(idx-1,true);};
a.onplay=a.onpause=function(){var p=!a.paused;$('#pp').innerHTML=p?'&#10074;&#10074;':'&#9654;';$('#plt').classList.toggle('on',p);};
a.onended=function(){ld(idx+1,true);};
a.ontimeupdate=function(){if(a.duration)$('#sk').value=a.currentTime/a.duration*100;save('pt',a.currentTime);};
$('#sk').oninput=function(){if(a.duration)a.currentTime=this.value/100*a.duration;};
$('#vl').oninput=function(){a.volume=this.value;};
})();
