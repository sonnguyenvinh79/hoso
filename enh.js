/* ===== BẢN IPHONE: bảng thành thẻ, số điện thoại bấm gọi được, thanh mục cuộn ngang ===== */
(function(){
  var app=document.getElementById('app'), navEl=document.getElementById('nav');
  var mq=window.matchMedia('(max-width:900px)');
  var TELRE=/0\d{2,3}[ .]?\d{3}[ .]?\d{3,4}/g;
  function linkify(el){
    var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null), list=[], n;
    while((n=w.nextNode())){ if(n.parentElement.closest('a,textarea,.cheptxt,.pre,.quote')) continue; TELRE.lastIndex=0; if(TELRE.test(n.nodeValue)) list.push(n); }
    list.forEach(function(n){
      var t=n.nodeValue, f=document.createDocumentFragment(), last=0, m; TELRE.lastIndex=0;
      while((m=TELRE.exec(t))){
        var d=m[0].replace(/\D/g,''), before=t.charAt(m.index-1), after=t.charAt(m.index+m[0].length);
        if(d.length<9||d.length>11||/\d/.test(before)||/\d/.test(after)) continue;
        f.appendChild(document.createTextNode(t.slice(last,m.index)));
        var a=document.createElement('a'); a.className='tel'; a.href='tel:'+d; a.textContent=m[0]; f.appendChild(a); last=m.index+m[0].length;
      }
      if(last){ f.appendChild(document.createTextNode(t.slice(last))); n.parentNode.replaceChild(f,n); }
    });
  }
  function cards(t){
    if(t.dataset.m) return; t.dataset.m='1';
    if(!mq.matches||t.classList.contains('tkb')||!t.tHead||t.querySelector('[colspan],[rowspan]')) return;
    var hs=[].map.call(t.tHead.rows[0].cells,function(c){return c.textContent.trim()});
    var wide=t.getBoundingClientRect().width>(t.parentElement.clientWidth+2);
    var longtxt=hs.length>=4&&[].some.call(t.querySelectorAll('tbody td'),function(td){return td.textContent.length>70});
    if(hs.length<6&&!wide&&!longtxt) return;
    var ti=-1; hs.forEach(function(h,i){ if(ti<0&&/^(Họ và tên|Hoạt động)/.test(h)) ti=i; });
    if(ti<0&&/^(Lớp|Môn|Khối)$/.test(hs[0])) ti=0;
    t.classList.add('mc'); if(t.parentElement.classList.contains('tw')) t.parentElement.classList.add('mcw');
    [].forEach.call(t.tBodies,function(b){[].forEach.call(b.rows,function(r){[].forEach.call(r.cells,function(td,i){
      var txt=td.textContent.trim();
      if(hs[i]==='#'||(!txt&&!td.querySelector('img,input,select,textarea'))){td.classList.add('e');return}
      if(i===ti){td.classList.add('mt');return}
      if(hs[i]) td.dataset.l=hs[i];
      if(txt.length>34) td.classList.add('blk');
    })})});
  }
  var busy=false, obs;
  function enhance(){
    busy=false; obs.disconnect();
    try{
      [].forEach.call(app.querySelectorAll('table'),cards);
      [].forEach.call(app.querySelectorAll('td,.kv>div,.room,.ph span,.card>p'),function(el){ if(!el.dataset.tl){el.dataset.tl='1';linkify(el)} });
      var on=navEl.querySelector('.on'); if(on) navEl.scrollLeft=on.offsetLeft-(navEl.clientWidth-on.offsetWidth)/2;
    }catch(e){}
    obs.observe(app,{childList:true,subtree:true}); obs.observe(navEl,{childList:true});
  }
  obs=new MutationObserver(function(){ if(!busy){busy=true;(window.requestAnimationFrame||setTimeout)(enhance)} });
  enhance();
})();
