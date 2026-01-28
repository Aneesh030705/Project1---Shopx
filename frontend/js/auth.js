// Robust frontend auth: safe fetch to backend and role-based redirects
(function(){
  function qs(sel, ctx){ return (ctx||document).querySelector(sel); }
  function qsa(sel, ctx){ return Array.prototype.slice.call((ctx||document).querySelectorAll(sel)); }

  function isLoggedIn(){ return localStorage.getItem('isLoggedIn') === 'true'; }

  function setSession(email, token, role){
    try{
      if (token) localStorage.setItem('token', token);
      if (role) localStorage.setItem('role', role);
      if (email) localStorage.setItem('email', email);
      localStorage.setItem('username', String(email||'').split('@')[0] || '');
      localStorage.setItem('isLoggedIn', 'true');
    }catch(e){}
  }

  function clearSession(){
    try{
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('email');
      localStorage.removeItem('username');
      localStorage.removeItem('isLoggedIn');
    }catch(e){}
  }

  function updateHeader(){
    var links = qsa('.nav-list a');
    links.forEach(function(a){
      var href = a.getAttribute('href') || '';
      var text = a.textContent.trim().toLowerCase();
      if (href.indexOf('login.html') !== -1 || text === 'login'){
        if (isLoggedIn()){
          a.textContent = 'Logout';
          a.setAttribute('href', '#');
          a.onclick = function(e){ e.preventDefault(); clearSession(); location.href = 'login.html'; };
        } else {
          a.textContent = 'Login';
          a.setAttribute('href', 'login.html');
        }
      }
    });
  }

  function showAlert(msg){
    try{ if (window.modalAlert) { window.modalAlert(msg); return; } }catch(e){}
    alert(msg);
  }

  // Handle login form submission with safe fetch/JSON handling
  // Only attach this handler on the actual login page (has #login-heading)
  function handleLoginForm(){
    if (!qs('#login-heading')) return; // not the login page
    var form = qs('form'); if (!form) return;
    form.addEventListener('submit', function(e){
      e.preventDefault();
      var email = (qs('#email', form) && qs('#email', form).value || '').trim();
      var password = (qs('#password', form) && qs('#password', form).value || '').trim();
      if (!email || !password){ showAlert('Email and password are required'); return; }

      // Ensure we call the backend directly on port 5000
      fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password })
      }).then(function(res){
        // Only call res.json() on successful responses
        if (res.ok){
          return res.json().catch(function(){ throw new Error('Invalid JSON in success response'); });
        }
        // For error responses, read text and try to parse JSON to extract message
        return res.text().then(function(txt){
          try{
            var obj = JSON.parse(txt);
            var msg = obj && obj.message ? obj.message : JSON.stringify(obj);
            throw new Error(msg || 'Login failed');
          } catch(parseErr){
            // Not JSON
            var t = txt && txt.trim() ? txt : 'Login failed';
            throw new Error(t);
          }
        });
      }).then(function(json){
        // Expect { token, role, email }
        if (!json || !json.token) { showAlert('Login failed: missing token'); return; }
        setSession(json.email || email, json.token, json.role || 'user');
        var dest = (json.role === 'admin') ? 'admin.html' : 'index.html';
        location.href = dest;
      }).catch(function(err){
        showAlert(err && err.message ? err.message : 'Login failed');
      });
    });
  }

  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', function(){ updateHeader(); handleLoginForm(); });
  } else { updateHeader(); handleLoginForm(); }

})();
// Simple frontend auth using localStorage
// (duplicate/old code removed) keep the single robust implementation above
