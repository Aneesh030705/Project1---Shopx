// Products rendering and Add to Cart (reads from localStorage 'products')
(function(){
  function qs(s, ctx){ return (ctx||document).querySelector(s); }
  function qsa(s, ctx){ return Array.prototype.slice.call((ctx||document).querySelectorAll(s)); }

  async function fetchProducts(){
    try{
      var res = await fetch('http://localhost:5000/api/products')
      if (!res.ok) return []
      return await res.json()
    }catch(e){ return [] }
  }

  function formatINR(v){
    try{ return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(v); }
    catch(e){ return '₹'+String(v).replace(/\B(?=(\d{3})+(?!\d))/g,','); }
  }

  function parsePrice(text){
    if (!text) return 0;
    var cleaned = String(text).replace(/[₹,\s]/g,'').replace(/[^0-9.\-]/g,'');
    var n = parseFloat(cleaned); if (isNaN(n)) return 0; return Math.round(n);
  }

  async function renderProducts(){
    var grid = qs('#product-grid'); if (!grid) return;
    var list = await fetchProducts(); grid.innerHTML = '';
    if (!list || !list.length){ grid.innerHTML = '<p class="section-title">No products available.</p>'; return; }
    list.forEach(function(p){
      var art = document.createElement('article'); art.className = 'product-card'; art.dataset.id = p.id;
      var id = p._id || p.id || '';
      art.dataset.id = id;
      var imgSrc = p.image && String(p.image).trim() ? p.image : ('https://via.placeholder.com/400x300?text=' + encodeURIComponent(p.name));
      art.innerHTML = '\n        <img class="product-img" src="' + imgSrc + '" alt="' + escapeHtml(p.name) + '">\n        <h3 class="product-name">' + escapeHtml(p.name) + '</h3>\n        <p class="product-price">' + formatINR(p.price) + '</p>\n        <button type="button" class="btn btn-primary add-to-cart">Add to Cart</button>\n      ';
      grid.appendChild(art);
    });
  }

  function escapeHtml(str){ return String(str).replace(/[&<>"'`]/g,function(s){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;","`":"&#96;"})[s]; }); }

  // Add to Cart logic (localStorage 'cart')
  function getCart(){ try{ return JSON.parse(localStorage.getItem('cart')||'[]'); }catch(e){ return []; } }
  function saveCart(c){ try{ localStorage.setItem('cart', JSON.stringify(c)); }catch(e){} }
  function addToCartItem(item){
    var cart = getCart();
    var existing = cart.find(function(i){ return String(i.id) === String(item.id); });
    if (existing) existing.quantity = (Number(existing.quantity)||0) + 1;
    else cart.push({ id: item.id, name: item.name, price: item.price, quantity: 1 });
    saveCart(cart);
    try{ if (window.modalAlert) { window.modalAlert('Added to cart'); } else { alert('Added to cart'); } }catch(e){}
  }

  document.addEventListener('click', function(e){
    if (!e.target.matches('.add-to-cart')) return;
    var btn = e.target; var card = btn.closest('.product-card'); if (!card) return;
    var id = card.dataset.id || '';
    var nameEl = qs('.product-name', card); var priceEl = qs('.product-price', card);
    var name = nameEl ? nameEl.textContent.trim() : '';
    var price = priceEl ? parsePrice(priceEl.textContent) : 0;
    if (!name) { try{ if (window.modalAlert) { window.modalAlert('Product name not found'); } else { alert('Product name not found'); } }catch(e){} return; }
    var pid = id || (name.trim().toLowerCase().replace(/\s+/g,'-')) || String(Date.now());
    addToCartItem({ id: pid, name: name, price: price });
  });

  // init
  if (document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', function(){ renderProducts(); });
  } else { renderProducts(); }

})();
