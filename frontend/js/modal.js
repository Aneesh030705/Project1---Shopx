/* Global custom modal utility
   Provides window.openModal(options) and window.modalAlert(message, title)
   Injects minimal CSS for backdrop, frosted card, and animations.
*/
(function(){
  if (window.openModal) return; // don't redefine

  // inject styles
  var css = "\n" +
    ".cm-overlay{position:fixed;inset:0;width:100%;height:100%;background:rgba(0,0,0,0.55);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:2147483646;opacity:0;pointer-events:none;transition:opacity .28s cubic-bezier(.2,.9,.2,1);}\n" +
    ".cm-overlay.cm-show{opacity:1;pointer-events:auto;}\n" +
    ".cm-card{width:100%;max-width:520px;background:rgba(255,255,255,0.12);backdrop-filter:blur(16px);border:1px solid rgba(255,255,255,0.18);border-radius:12px;box-shadow:0 30px 80px rgba(0,0,0,0.6);color:#fff;padding:20px;transform:scale(.96);opacity:0;transition:opacity .28s cubic-bezier(.2,.9,.2,1),transform .32s cubic-bezier(.2,.9,.2,1);}\n" +
    ".cm-overlay.cm-show .cm-card{transform:scale(1);opacity:1;}\n" +
    ".cm-title{font-size:1.125rem;margin:0 0 8px;color:#fff;}\n" +
    ".cm-message{color:rgba(255,255,255,0.9);margin-bottom:12px;white-space:pre-wrap;}\n" +
    ".cm-body{margin-bottom:8px;}\n" +
    ".cm-buttons{display:flex;gap:8px;justify-content:flex-end;margin-top:12px;}\n" +
    ".cm-btn{padding:8px 12px;border-radius:8px;border:1px solid rgba(255,255,255,0.06);background:rgba(255,255,255,0.06);color:#fff;cursor:pointer;}\n" +
    ".cm-btn.primary{background:linear-gradient(90deg,#7c5cff,#6ee7b7);border:none;color:#061118;}\n" +
    ".cm-error{color:#ff6b6b;font-size:0.9rem;margin-top:6px;}\n";
  var style = document.createElement('style'); style.textContent = css; document.head.appendChild(style);

  // create DOM
  var overlay = document.createElement('div'); overlay.className = 'cm-overlay'; overlay.setAttribute('aria-hidden','true');
  overlay.innerHTML = '<div class="cm-card" role="dialog" aria-modal="true">' +
                      '<h3 class="cm-title" id="cm-title"></h3>' +
                      '<div class="cm-message" id="cm-message"></div>' +
                      '<div class="cm-body" id="cm-body"></div>' +
                      '<div class="cm-buttons" id="cm-buttons"></div>' +
                      '</div>';
  document.body.appendChild(overlay);

  var titleEl = overlay.querySelector('#cm-title');
  var msgEl = overlay.querySelector('#cm-message');
  var bodyEl = overlay.querySelector('#cm-body');
  var btnsEl = overlay.querySelector('#cm-buttons');

  function clear(){ titleEl.textContent=''; msgEl.textContent=''; bodyEl.innerHTML=''; btnsEl.innerHTML=''; }

  function openModal(options){
    options = options || {};
    clear();
    titleEl.textContent = options.title || '';
    if (options.html){ msgEl.style.display='none'; bodyEl.innerHTML = options.html; } else { msgEl.style.display='block'; msgEl.textContent = options.message || ''; }
    // buttons: array [{text, primary, onClick, close}]
    var buttons = options.buttons || [{ text: 'OK', primary: true, close: true }];
    buttons.forEach(function(b){
      var btn = document.createElement('button'); btn.className = 'cm-btn' + (b.primary? ' primary':''); btn.textContent = b.text || 'OK';
      btn.addEventListener('click', function(ev){ try{ if (typeof b.onClick === 'function') b.onClick(ev); }catch(e){} if (b.close!==false) closeModal(); });
      btnsEl.appendChild(btn);
    });
    overlay.classList.add('cm-show'); overlay.setAttribute('aria-hidden','false');
    return new Promise(function(resolve){
      // resolve when closed
      var obs = new MutationObserver(function(){ if (!overlay.classList.contains('cm-show')){ obs.disconnect(); resolve(); } });
      obs.observe(overlay, { attributes: true, attributeFilter: ['class'] });
    });
  }

  function closeModal(){ overlay.classList.remove('cm-show'); overlay.setAttribute('aria-hidden','true'); }

  function modalAlert(message, title){ return openModal({ title: title||'Notice', message: message||'', buttons:[{text:'OK', primary:true}] }); }

  window.openModal = openModal; window.closeModal = closeModal; window.modalAlert = modalAlert;

})();
