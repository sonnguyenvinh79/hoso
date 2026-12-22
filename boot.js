/* Khởi động: lấy dữ liệu đã lưu trong máy (IndexedDB), chưa có thì mời nạp file */
(function(){
  var $=function(i){return document.getElementById(i)};
  function idb(){return new Promise(function(ok,no){var r=indexedDB.open('hoso',1);r.onupgradeneeded=function(){r.result.createObjectStore('kv')};r.onsuccess=function(){ok(r.result)};r.onerror=function(){no(r.error)}})}
  function dbget(k){return idb().then(function(d){return new Promise(function(ok,no){var q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=function(){ok(q.result)};q.onerror=function(){no(q.error)}})})}
  function dbset(k,v){return idb().then(function(d){return new Promise(function(ok,no){var t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=function(){ok()};t.onerror=function(){no(t.error)}})})}
  function dbdel(k){return idb().then(function(d){return new Promise(function(ok,no){var t=d.transaction('kv','readwrite');t.objectStore('kv').delete(k);t.oncomplete=function(){ok()};t.onerror=function(){no(t.error)}})})}
  function load(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.body.appendChild(s)})}
  function check(text){var o=JSON.parse(text);if(!o||!Array.isArray(o.hs)||!Array.isArray(o.gv)||!Array.isArray(o.lop))throw new Error('File này không phải file dữ liệu hồ sơ.');return o}
  var meta=null;
  function start(text){
    var o=check(text); meta={n:o.hs.length,g:o.gv.length,d:o.capnhat||'',mb:(text.length/1048576).toFixed(1)};
    $('data').textContent=text; $('boot').classList.add('hide'); $('q').classList.remove('hide'); $('ban').classList.remove('hide');
    $('sub').textContent=meta.d?'Dữ liệu cập nhật '+meta.d:'';
    return load('app.js').then(function(){return load('enh.js')});
  }
  function fail(e){$('boot').classList.remove('hide');$('msg').textContent=(e&&e.message)||'Không đọc được file.'}
  $('pickb').addEventListener('click',function(){$('file').click()});
  $('file').addEventListener('change',function(){
    var f=this.files&&this.files[0]; if(!f)return; $('msg').textContent='Đang đọc file…';
    var r=new FileReader(); r.onerror=function(){fail()};
    r.onload=function(){ try{check(r.result)}catch(e){fail(e);return}
      dbset('data',r.result).then(function(){location.reload()},function(){fail({message:'Máy không cho lưu dữ liệu (có thể đang ở chế độ duyệt riêng tư).'})}) };
    r.readAsText(f);
  });
  $('cfg').addEventListener('click',function(){
    $('cfgi').textContent=meta?('Đang có '+meta.n+' học sinh, '+meta.g+' giáo viên'+(meta.d?', cập nhật '+meta.d:'')+' ('+meta.mb+' MB). Ghi chú của Thầy lưu riêng và không mất khi nạp dữ liệu mới.'):'Chưa có dữ liệu.';
    $('c_del').classList.toggle('hide',!meta); $('cfgp').classList.add('on')});
  $('c_x').addEventListener('click',function(){$('cfgp').classList.remove('on')});
  $('cfgp').addEventListener('click',function(e){if(e.target===this)this.classList.remove('on')});
  $('c_new').addEventListener('click',function(){$('file').click()});
  $('c_del').addEventListener('click',function(){ if(confirm('Xóa dữ liệu hồ sơ khỏi máy này? Ghi chú vẫn giữ. Muốn dùng lại phải nạp file dữ liệu.')) dbdel('data').then(function(){location.reload()}) });
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-print]'); if(b) window.print()});
  var ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var standalone=window.navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches);
  if(ios&&!standalone) $('ios').classList.remove('hide');
  if(navigator.storage&&navigator.storage.persist) navigator.storage.persist().catch(function(){});
  if('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function(){});
  dbget('data').then(function(t){ if(t) return start(t) }).catch(fail);
})();
