/* v2 PORT (2026-12-13): live hiparda.com/static/guide_stories.js copied 1:1. Only changes, each marked «v2:»:
   data from window.PD_GUIDES (no fetch), shots from live-stories/guides/, no server «opened» POST (seen = localStorage pd-story-seen;
   seen guides start at the end of the row like the live server order), [data-guide] buttons outside the row, ?open=<id>, PDGuides.open(id).
   ---- live header ----
   GUIDE-STORIES (Ali, 2026-12-09): the story viewer of the guides row (partials/guide_stories.html).
Nothing is fetched before the first tap: then the guides' pages (section[data-gs-data], the page's
?v=) once. A page is our real screen scaled to the stage, moved so its frame box sits in the middle,
the rest dimmed and the framed part lifted; its title and line below. Tap the left 30 % = next, the
right 30 % = back (RTL), a sideways swipe, Esc / the cross closes, the arrow keys step. The last page
is the closing card; next on it closes. No auto-advance. Opening a guide posts the shop's "opened"
mark (data-gs-opened) and takes the ring off at once; on close a guide seen for the first time moves to the end of
the row, like Instagram (Ali, 2026-12-09); the server's own order puts it with the seen ones at the end. The page behind is inert while the dialog
is open and focus stays inside it. Escapes only: every word comes from the page. */
(function(){
"use strict";
if(window.__guideStories)return;window.__guideStories=1;
var row=document.getElementById("guide-stories"),view=document.getElementById("gs-view");
if(!row||!view)return;
var M=10,PAD=4,data=null,loading=null,G=null,i=0,opener=null,fresh=null,inerted=[],x0=null,y0=null;
var $=function(sel){return view.querySelector(sel)};
var stage=$(".gs-view__stage"),bars=$(".gs-view__bars"),foot=$(".gs-view__foot"),end=view.querySelector(".gs-view__end");
var base="../live-stories/guides/",v=row.getAttribute("data-gs-v");   /* v2: local copy of the live shots */
function fa(n){return String(n).replace(/\d/g,function(d){return String.fromCharCode(0x06F0+(+d))})}
function src(shot){return base+shot}   /* v2 */
function el(t,c){var e=document.createElement(t);if(c)e.className=c;return e}
function fetchData(){return Promise.resolve(data=window.PD_GUIDES)}   /* v2: data file instead of fetch */
function open(id,btn){
  if(!btn||!btn.closest(".gs__item"))btn=row.querySelector('.gs__btn[data-guide="'+id+'"]')||btn;   /* v2: opened from outside the row */
  fetchData().then(function(d){
    var g=null;for(var k=0;k<d.guides.length;k++)if(d.guides[k].id===id)g=d.guides[k];
    if(!g)return;
    G=g;i=0;opener=btn;
    var vi=$(".gs-view__icon"),face=btn.querySelector(".gs__face"),li=btn.closest(".gs__item");
    vi.innerHTML="";if(face&&face.firstElementChild)vi.appendChild(face.firstElementChild.cloneNode(true));
    vi.setAttribute("data-tone",li&&li.getAttribute("data-tone")||"");
    $(".gs-view__name").textContent=g.title;
    bars.innerHTML="";for(var n=0;n<=g.slides.length;n++)bars.appendChild(el("span","gs-view__bar"));
    if(view.parentNode!==document.body)document.body.appendChild(view);
    inerted=[];
    Array.prototype.forEach.call(document.body.children,function(c){
      if(c!==view&&c.tagName!=="SCRIPT"&&!c.inert){c.inert=true;inerted.push(c)}});
    view.hidden=false;document.documentElement.classList.add("gs-open");
    show();$(".gs-view__close").focus();
    fresh=li&&!li.classList.contains("is-seen")?li:null;if(li)li.classList.add("is-seen");
    tell(id);
  },function(){});
}
function tell(id){   /* v2: no server; the "opened" mark is kept in localStorage */
  var l=seenList();if(l.indexOf(id)<0){l.push(id);try{localStorage.setItem("pd-story-seen",JSON.stringify(l))}catch(e){}}
}
function seenList(){try{return JSON.parse(localStorage.getItem("pd-story-seen")||"[]")}catch(e){return[]}}
function close(){
  if(view.hidden)return;
  view.hidden=true;document.documentElement.classList.remove("gs-open");
  inerted.forEach(function(c){c.inert=false});inerted=[];
  stage.innerHTML="";
  if(fresh&&fresh.parentNode){fresh.parentNode.appendChild(fresh);fresh=null}   /* seen: to the end of the row */
  if(opener&&opener.focus)try{opener.focus({preventScroll:true})}catch(e){opener.focus()}
}
function show(){
  var total=G.slides.length+1,k;
  for(k=0;k<bars.children.length;k++)bars.children[k].className="gs-view__bar"+(k<i?" is-done":k===i?" is-now":"");
  $(".gs-view__count").textContent=fa(i+1)+" "+row.getAttribute("data-gs-of")+" "+fa(total);
  stage.innerHTML="";stage.classList.remove("is-scroll","is-end");stage.scrollTop=0;
  foot.innerHTML="";
  if(i===G.slides.length){                       /* the closing card */
    stage.classList.add("is-end");
    var card=el("div","gs-view__endface"),ic=el("span","gs-view__endicon"),nm=el("p","gs-view__endname");
    ic.innerHTML=$(".gs-view__icon").innerHTML;ic.setAttribute("data-tone",$(".gs-view__icon").getAttribute("data-tone")||"");nm.textContent=G.title;card.appendChild(ic);card.appendChild(nm);
    stage.appendChild(card);
    $(".gs-view__title").textContent=end.querySelector(".gs-view__end-title").textContent;
    $(".gs-view__line").innerHTML=end.querySelector(".gs-view__end-line").innerHTML;   /* our own markup: the handle in its <bdi> */
    if(G.video){var vid=end.querySelector(".gs-view__video").cloneNode(true);
      vid.href="/m/shop/training#training-"+encodeURIComponent(G.video);foot.appendChild(vid)}
    foot.appendChild(end.querySelector(".gs-view__support").cloneNode(true));
    if(after){var go=el("a","gs-view__btn gs-view__btn--primary");go.href=after.href;go.textContent=after.label;foot.insertBefore(go,foot.firstChild)}   /* v2 2026-12-14: opened from the home maze: the end card leads into the step's journey */
    return;
  }
  var s=G.slides[i],W=stage.clientWidth-2*M,H=stage.clientHeight,iw=s.size[0],ih=s.size[1],sc=W/iw,top=0;
  $(".gs-view__title").textContent=s.title;$(".gs-view__line").textContent=s.text;
  if(s.box)top=Math.max(0,Math.min(ih*sc-H,(s.box[1]+s.box[3]/2)*sc-H/2));
  var shot=el("div","gs-view__shot"),img=new Image();
  img.src=src(s.shot);img.width=Math.round(iw*sc);img.height=Math.round(ih*sc);img.alt=s.alt||s.title;img.decoding="async";
  shot.appendChild(img);
  var nx=G.slides[i+1];if(nx)(new Image()).src=src(nx.shot);
  if(!s.box&&ih*sc>H){stage.classList.add("is-scroll");stage.appendChild(shot);return}
  shot.style.transform="translate("+M+"px,"+(-top)+"px)";
  stage.appendChild(shot);
  if(s.box){
    var x=s.box[0]*sc,y=s.box[1]*sc,w=s.box[2]*sc,h=s.box[3]*sc,
        L=(M+x-PAD)+"px",T=(y-top-PAD)+"px",BW=(w+2*PAD)+"px",BH=(h+2*PAD)+"px";
    var hole=el("div","gs-view__hole"),lift=el("div","gs-view__lift");
    hole.style.left=lift.style.left=L;hole.style.top=lift.style.top=T;
    hole.style.width=lift.style.width=BW;hole.style.height=lift.style.height=BH;
    lift.style.backgroundImage='url("'+src(s.shot)+'")';
    lift.style.backgroundSize=(iw*sc)+"px "+(ih*sc)+"px";
    lift.style.backgroundPosition=(-(x-PAD))+"px "+(-(y-PAD))+"px";
    stage.appendChild(hole);stage.appendChild(lift);
  }
}
function next(){if(!G)return;if(i<G.slides.length){i++;show()}else if(after){location.href=after.href}else close()}
function prev(){if(G&&i>0){i--;show()}}
row.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest(".gs__btn");if(!b||!row.contains(b))return;
  after=null;open(b.getAttribute("data-guide"),b);
});
/* v2: seen guides start at the end (live server order); other [data-guide] buttons; ?open=<id>; PDGuides.open */
(function(){var l=seenList(),ul=row.querySelector(".gs__list");Array.prototype.forEach.call(row.querySelectorAll(".gs__item"),function(li){var b=li.querySelector(".gs__btn");if(b&&l.indexOf(b.getAttribute("data-guide"))>=0){li.classList.add("is-seen");ul.appendChild(li)}})})();
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-guide]");if(!b||row.contains(b)||view.contains(b))return;e.preventDefault();open(b.getAttribute("data-guide"),b)});
var after=null;   /* v2 2026-12-14: {href,label} = where the guide leads at its end (home maze button) */
window.PDGuides={open:function(id,then){after=then||null;open(id,null)},close:close};
var q0=new URLSearchParams(location.search).get("open");if(q0)open(q0,null);
$(".gs-view__tap--next").addEventListener("click",next);
$(".gs-view__tap--prev").addEventListener("click",prev);
$(".gs-view__close").addEventListener("click",close);
window.addEventListener("resize",function(){if(!view.hidden&&G)show()});
document.addEventListener("keydown",function(e){
  if(view.hidden)return;
  if(e.key==="Tab"){
    var f=Array.prototype.filter.call(view.querySelectorAll("button,a[href]"),function(x){return x.offsetParent!==null});
    if(!f.length)return;
    if(e.shiftKey&&document.activeElement===f[0]){e.preventDefault();f[f.length-1].focus()}
    else if(!e.shiftKey&&document.activeElement===f[f.length-1]){e.preventDefault();f[0].focus()}
  }
  else if(e.key==="Escape")close();
  else if(e.key==="ArrowLeft")next();
  else if(e.key==="ArrowRight")prev();
});
var wrap=$(".gs-view__wrap");
wrap.addEventListener("touchstart",function(e){x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
wrap.addEventListener("touchend",function(e){
  if(x0===null)return;
  var dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=y0=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>2*Math.abs(dy))(dx>0?next:prev)();   /* a scroll never turns the page */
},{passive:true});
})();
