(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var LOADER='<img class="ld" src="assets/images/loader.png" alt="Loading">';
var P=window.TT_PRODUCTS,byId={};P.forEach(function(p){byId[p.id]=p});
var money=function(n){return 'Ksh '+n.toLocaleString('en-KE')};
var cart=[];try{cart=JSON.parse(localStorage.getItem('tt_cart')||'[]')}catch(e){}
cart=cart.filter(function(c){return byId[c.id]});
var save=function(){try{localStorage.setItem('tt_cart',JSON.stringify(cart))}catch(e){}};

/* splash */
var t0=Date.now();
function hideSplash(){var s=$('#splash');setTimeout(function(){s.classList.add('gone')},Math.max(0,1300-(Date.now()-t0)))}
window.addEventListener('load',hideSplash);setTimeout(hideSplash,4000);

/* toast */
var tt;function toast(m){var t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on')},2200)}

/* loader on every button */
function withLoader(el,fn,ms){
  if(el.dataset.busy)return;el.dataset.busy='1';
  var html=el.innerHTML;el.classList.add('loading');el.innerHTML=LOADER;
  setTimeout(function(){delete el.dataset.busy;el.classList.remove('loading');if(el.isConnected)el.innerHTML=html;fn&&fn()},ms||(el.hasAttribute("data-quick")?400:750));
}
/* ripple */
document.addEventListener('pointerdown',function(e){
  var b=e.target.closest('.btn');if(!b||b.classList.contains('loading'))return;
  var r=b.getBoundingClientRect(),s=Math.max(r.width,r.height),d=document.createElement('span');
  d.className='ripple';d.style.cssText='width:'+s+'px;height:'+s+'px;left:'+(e.clientX-r.left-s/2)+'px;top:'+(e.clientY-r.top-s/2)+'px';
  b.appendChild(d);setTimeout(function(){d.remove()},600);
});

/* helpers */
function go(sel){closeAll();var el=$(sel);if(el)el.scrollIntoView({behavior:'smooth'})}
function wa(text){var u='https://wa.me/'+window.TT_WHATSAPP+(text?'?text='+encodeURIComponent(text):'');window.open(u,'_blank','noopener')}
function call(){window.location.href='tel:'+window.TT_PHONE}
function openPanel(id){closeAll();$(id).classList.add('open');$(id).setAttribute('aria-hidden','false');$('#scrim').classList.add('on')}
function closeAll(){['#drawer','#cart'].forEach(function(i){$(i).classList.remove('open');$(i).setAttribute('aria-hidden','true')});$('#scrim').classList.remove('on')}
$('#scrim').addEventListener('click',closeAll);

/* shop */
var CHIPS=[['All',function(){return true}],['Cylindrical',function(p){return p.sub==='Cylindrical'}],['Loft',function(p){return p.sub==='Rectangular Loft'}],['Nestable',function(p){return p.sub==='Nestable'}],['Underground',function(p){return p.sub==='Underground'}],['Horizontal',function(p){return p.sub==='Horizontal'}],['Hopper',function(p){return p.sub==='Conical Hopper'}],['Sanitation',function(p){return p.cat==='sanitation'}],['Pipes',function(p){return p.cat==='pipes'}],['Bins',function(p){return p.cat==='bins'}],['Lifestyle',function(p){return p.cat==='lifestyle'}],['Road Safety',function(p){return p.cat==='road'}]];
var cur=0,query='';
$('#chips').innerHTML=CHIPS.map(function(c,i){return '<button class="chip'+(i?'':' on')+'" data-chip="'+i+'" data-quick>'+c[0]+'</button>'}).join('');
function render(){
  var q=query.toLowerCase(),list=P.filter(function(p){return CHIPS[cur][1](p)&&(!q||(p.name+' '+p.sub).toLowerCase().indexOf(q)>-1)});
  $('#grid').innerHTML=list.map(function(p,i){
    return '<article class="card in" style="animation-delay:'+Math.min(i,10)*40+'ms"><div class="im"><img src="'+p.img+'" alt="'+p.name+'" loading="lazy"></div><div class="bd"><small>'+p.sub+'</small><h4>'+p.name+'</h4><div class="price">'+(p.price?money(p.price):p.range)+'</div><button class="btn" data-act="add" data-id="'+p.id+'" data-quick>Add to Cart</button></div></article>';
  }).join('');
  $('#none').hidden=!!list.length;
}
function setChip(i){cur=i;$$('.chip').forEach(function(c,k){c.classList.toggle('on',k===i)});render()}
var FILT={tanks:1,sanitation:7,pipes:8,bins:9,lifestyle:10,road:11};
$('#q').addEventListener('input',function(e){query=e.target.value;render()});

/* cart */
function renderCart(){
  var n=cart.reduce(function(a,c){return a+c.qty},0),el=$('#cc');el.textContent=n;el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump');
  var total=0,quote=false;
  $('#items').innerHTML=cart.length?cart.map(function(c){var p=byId[c.id];if(p.price)total+=p.price*c.qty;else quote=true;
    return '<div class="ci"><img src="'+p.img+'" alt=""><div><h4>'+p.name+'</h4><small>'+(p.price?money(p.price):p.range)+'</small><div class="row"><div class="q"><button data-act="dec" data-id="'+p.id+'" data-quick aria-label="Less">−</button><span>'+c.qty+'</span><button data-act="inc" data-id="'+p.id+'" data-quick aria-label="More">+</button></div><button class="rm" data-act="rm" data-id="'+p.id+'" data-quick>Remove</button></div></div></div>'}).join(''):'<div class="empty"><p>Your cart is empty.</p></div>';
  $('#total').textContent=money(total);
  $('#tnote').textContent=quote?'Pipe-size items are priced by range and confirmed on WhatsApp; they are not included in the total.':'Free delivery to major towns.';
  $('#cfoot').hidden=!cart.length;
  if(!cart.length){$('#co').hidden=true}
  save();
}
function add(id,d){var c=cart.filter(function(x){return x.id===id})[0];if(!c){if(d>0)cart.push({id:id,qty:1})}else{c.qty+=d;if(c.qty<1)cart=cart.filter(function(x){return x.id!==id})}renderCart()}
function totalNum(){return cart.reduce(function(a,c){var p=byId[c.id];return a+(p.price?p.price*c.qty:0)},0)}

/* actions */
var ACT={
  menu:function(){$('#drawer').classList.contains('open')?closeAll():openPanel('#drawer')},
  cart:function(){$('#cart').classList.contains('open')?closeAll():(openPanel('#cart'),$('#co').hidden=true,$('#items').hidden=false,$('#cfoot').hidden=!cart.length)},
  search:function(){go('#shop');setTimeout(function(){$('#q').focus({preventScroll:true})},500)},
  add:function(el){add(el.dataset.id,1);toast('Added to cart');el.textContent='Added ✓';setTimeout(function(){if(el.isConnected)el.textContent='Add to Cart'},1200)},
  inc:function(el){add(el.dataset.id,1)},dec:function(el){add(el.dataset.id,-1)},rm:function(el){add(el.dataset.id,-99)},
  checkout:function(){$('#items').hidden=true;$('#cfoot').hidden=true;$('#co').hidden=false;$('#cart').scrollTo({top:0,behavior:'smooth'})},
  back:function(){$('#co').hidden=true;$('#items').hidden=false;$('#cfoot').hidden=!cart.length}
};
document.addEventListener('click',function(e){
  var el=e.target.closest('button,.btn');
  if(!el||el.getAttribute('type')==='submit'||el.dataset.busy)return;
  var d=el.dataset,fn;
  if(d.act&&d.act!=='add'||d.act==='add')fn=function(){ACT[d.act](el)};
  if(d.go!==undefined)fn=function(){go(d.go)};
  if(d.call!==undefined)fn=function(){call()};
  if(d.wa!==undefined)fn=function(){wa('Hello TopTank, I would like to make an enquiry.')};
  if(d.chip!==undefined)fn=function(){setChip(+d.chip)};
  if(d.filter!==undefined)fn=function(){setChip(FILT[d.filter]);go('#shop')};
  if(el.id==='totop')fn=function(){window.scrollTo({top:0,behavior:'smooth'})};
  if(!fn)return;
  e.preventDefault();
  if(d.act==='menu'||d.act==='cart'){ /* close buttons keep their own loader but short */ }
  withLoader(el,fn);
});
$$('a[data-go]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();go(a.dataset.go)})});

/* forms -> WhatsApp (loader on submit button) */
function formSubmit(form,build){
  form.addEventListener('submit',function(e){e.preventDefault();
    var b=$('button[type=submit]',form);
    withLoader(b,function(){build(new FormData(form))},1100);
  });
}
formSubmit($('#co'),function(f){
  var lines=cart.map(function(c,i){var p=byId[c.id];return (i+1)+'. '+p.name+' | Qty: '+c.qty+' | '+(p.price?money(p.price*c.qty):p.range+' (to confirm)')});
  var msg='*NEW TOPTANK ORDER*\n\n*Product Details*\n'+lines.join('\n')+'\n*Colour:* '+f.get('color')+'\n*Total:* '+money(totalNum())+(cart.some(function(c){return !byId[c.id].price})?' + price-range items to be confirmed':'')+'\n\n*Delivery Details*\n*Full name:* '+f.get('name')+'\n*Phone:* '+f.get('phone')+'\n*Email:* '+f.get('email')+'\n*Address & landmarks:* '+f.get('addr')+'\n*Preferred delivery:* '+String(f.get('when')).replace('T',' ')+'\n*Payment method:* '+f.get('pay')+'\n*Installation:* '+f.get('inst')+'\n*Fixed tap:* '+f.get('tap')+(f.get('note')?'\n*Note:* '+f.get('note'):'');
  wa(msg);cart=[];renderCart();closeAll();toast('Order ready – send it on WhatsApp');$('#co').reset();
});
formSubmit($('#cform'),function(f){
  wa('*CUSTOM PRODUCT REQUEST*\n\n*Name:* '+f.get('name')+'\n*Company:* '+(f.get('company')||'-')+'\n*Phone:* '+f.get('phone')+'\n*Product:* '+f.get('product')+'\n*Details:* '+f.get('desc'));
  $('#cform').reset();
});

/* reveal, to-top */
var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('vis');io.unobserve(x.target)}})},{threshold:.12});
$$('.rv').forEach(function(el){io.observe(el)});
window.addEventListener('scroll',function(){$('#totop').classList.toggle('on',window.scrollY>600)},{passive:true});

/* hero video + bubbles */
var v=$('.hero video');if(v){v.muted=true;var pl=v.play();if(pl&&pl.catch)pl.catch(function(){})}
(function(){
  if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  var c=$('#bubbles'),x=c.getContext('2d'),W,H,bs=[],on=true;
  function size(){W=c.width=c.offsetWidth;H=c.height=c.offsetHeight}size();addEventListener('resize',size);
  for(var i=0;i<22;i++)bs.push({x:Math.random(),y:Math.random(),r:3+Math.random()*9,s:.0006+Math.random()*.0016,w:Math.random()*6});
  new IntersectionObserver(function(e){on=e[0].isIntersecting;if(on)loop()}).observe(c);
  function loop(){if(!on)return;x.clearRect(0,0,W,H);bs.forEach(function(b){b.y-=b.s;b.w+=.02;if(b.y<-.05){b.y=1.05;b.x=Math.random()}
    var px=b.x*W+Math.sin(b.w)*10,py=b.y*H;x.beginPath();x.arc(px,py,b.r,0,7);x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=1.5;x.stroke();x.fillStyle='rgba(255,255,255,.12)';x.fill();
    x.beginPath();x.arc(px-b.r*.3,py-b.r*.3,b.r*.2,0,7);x.fillStyle='rgba(255,255,255,.7)';x.fill()});requestAnimationFrame(loop)}
  loop();
})();

render();renderCart();
})();
