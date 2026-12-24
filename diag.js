// Dummy Ward: an on-screen problem log, so a photo of the page shows what went wrong on a headset or phone
(function(){
  var box=null, lines=[], max=40;
  function ui(){
    if(box||!document.body) return box;
    box=document.createElement('div');
    box.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;max-height:46%;overflow:auto;background:rgba(10,14,12,.92);color:#f2d0c8;font:13px/1.35 monospace;padding:8px 10px;border:1px solid #c0392b;border-radius:6px;z-index:99999;white-space:pre-wrap;display:none';
    var x=document.createElement('div'); x.textContent='Problem log (tap to hide)'; x.style.cssText='color:#fff;font-weight:bold;margin-bottom:4px';
    box.appendChild(x); box.onclick=function(){box.style.display='none'};
    var pre=document.createElement('div'); pre.id='dwlog'; box.appendChild(pre); document.body.appendChild(box);
    return box;
  }
  function add(kind,msg){
    msg=String(msg||'').slice(0,400);
    if(lines.length&&lines[lines.length-1].indexOf(msg)>=0) return;
    if(!lines.length&&window.dwinfo) lines.push('INFO: '+window.dwinfo);
    lines.push(kind+': '+msg); if(lines.length>max) lines.shift();
    if(!ui()) return; box.style.display='block'; document.getElementById('dwlog').textContent=lines.join('\n');
  }
  window.dwlog=add;
  var e0=console.error.bind(console), w0=console.warn.bind(console);
  var keep=/error|lost|fail|webgl|xr|context|memory|abort|unreachable/i;
  console.error=function(){ var m=[].slice.call(arguments).join(' '); if(keep.test(m)&&!/^\s*at: /.test(m)) add('ERR',m); e0.apply(null,arguments); };
  console.warn=function(){ var m=[].slice.call(arguments).join(' '); if(/webgl|context|xr|lost/i.test(m)) add('WARN',m); w0.apply(null,arguments); };
  window.addEventListener('error',function(e){ add('JS',(e.message||'')+' '+(e.filename||'').split('/').pop()+':'+(e.lineno||'')); });
  window.addEventListener('unhandledrejection',function(e){ add('JS',e.reason&&(e.reason.message||e.reason)); });
  window.addEventListener('DOMContentLoaded',function(){
    var info='';
    try{ var c=document.createElement('canvas'), g=c.getContext('webgl2');
      if(!g) info='WebGL2: NOT AVAILABLE';
      else{ var d=g.getExtension('WEBGL_debug_renderer_info'); info='GPU: '+(d?g.getParameter(d.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER))+' | multiview: '+(!!g.getExtension('OVR_multiview2')); }
    }catch(err){ info='WebGL2 check failed: '+err; }
    info+=' | WebXR: '+(!!navigator.xr)+' | '+navigator.userAgent.replace(/Mozilla\/5.0 /,'').slice(0,140);
    window.dwinfo=info;
    var cv=document.getElementById('canvas');
    if(cv){ cv.addEventListener('webglcontextlost',function(){ add('LOST','The graphics context was lost. '+info); },false); }
    if(/Quest|OculusBrowser|Pico|VR/.test(navigator.userAgent)&&navigator.xr&&navigator.xr.isSessionSupported) navigator.xr.isSessionSupported('immersive-vr').then(function(ok){ if(!ok) add('XR','This browser says immersive VR is not supported here. '+info); });
  });
})();
