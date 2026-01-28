(function(){
  // Renders products from localStorage key 'products' into .product-grid
  function qs(sel, ctx){ return (ctx||document).querySelector(sel); }
  function qsa(sel, ctx){ return Array.prototype.slice.call((ctx||document).querySelectorAll(sel)); }

  function getProducts(){
    try{ return JSON.parse(localStorage.getItem('products')||'[]'); }catch(e){ return []; }
  }

  function formatINR(v){
    try{ return new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(v); }
    catch(e){ return '₹'+String(v).replace(/\B(?=(\d{3})+(?!\d))/g,','); }
  }

  function escapeHtml(str){ return String(str).replace(/[&<>"'`]/g,function(s){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;","`":"&#96;"})[s]; }); }

  function render(){
    var grid = qs('#product-grid'); if(!grid) return;
    var list = getProducts(); grid.innerHTML = '';
    if(!list.length){
      grid.innerHTML = '<p class="section-title">No products available.</p>'; return;
    }
    list.forEach(function(p){
      var art = document.createElement('article'); art.className = 'product-card';
      art.innerHTML = '\n        <img class="product-img" src="https://via.placeholder.com/400x300?text='+encodeURIComponent(p.name)+'" alt="'+escapeHtml(p.name)+'">\n        <h3 class="product-name">'+escapeHtml(p.name)+'</h3>\n        <p class="product-price">'+formatINR(p.price)+'</p>\n        <button type="button" class="btn btn-primary add-to-cart">Add to Cart</button>\n      ';
      grid.appendChild(art);
    });
  }

  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
