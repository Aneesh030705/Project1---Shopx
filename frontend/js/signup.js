// Signup form handling: validate and POST to backend register endpoint
(function(){
  function qs(sel, ctx){ return (ctx||document).querySelector(sel); }

  function showModal(msg){
    try{ if (window.modalAlert) return window.modalAlert(msg); }catch(e){}
    // fallback: log
    console.error(msg);
    return Promise.resolve();
  }

  function handle(){
    var form = qs('form'); if (!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var email = (qs('#email', form) && qs('#email', form).value || '').trim();
      var password = (qs('#password', form) && qs('#password', form).value) || '';
      var confirm = (qs('#confirm-password', form) && qs('#confirm-password', form).value) || '';

      if (!email || !password || !confirm){ showModal('Please fill all fields'); return; }
      if (password !== confirm){ showModal('Passwords do not match'); qs('#confirm-password').focus(); return; }

      fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password })
      }).then(function(res){
        if (res.ok) {
          return res.json().catch(function(){ return {}; });
        }
        return res.text().then(function(txt){
          try{
            var obj = JSON.parse(txt);
            var msg = obj && obj.message ? obj.message : JSON.stringify(obj);
            throw new Error(msg || 'Registration failed');
          } catch(err){
            var t = txt && txt.trim() ? txt : 'Registration failed';
            throw new Error(t);
          }
        });
      }).then(function(json){
        // success
        showModal('Account created successfully').then(function(){ location.href = 'login.html'; });
      }).catch(function(err){
        showModal(err && err.message ? err.message : 'Registration failed');
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', handle);
  else handle();

})();
