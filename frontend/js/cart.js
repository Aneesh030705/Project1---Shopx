(function(){
  // Simple cart page logic using localStorage key 'cart'
  function qs(sel, ctx){ return (ctx || document).querySelector(sel); }
  function qsa(sel, ctx){ return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  function getCart(){
    try{ return JSON.parse(localStorage.getItem('cart')||'[]'); } catch(e){ return []; }
  }
  function saveCart(cart){
    try{ localStorage.setItem('cart', JSON.stringify(cart)); } catch(e){}
  }

  function formatINR(value){
    try{
      return new Intl.NumberFormat('en-IN',{ style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);
    } catch(e){ return '₹' + String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  }

  function renderItem(item){
    // item: { id, name, price, quantity }
    var li = document.createElement('li');
    li.className = 'cart-item product-card';
    li.dataset.id = item.id;
    li.innerHTML = '\n      <div style="display:flex;gap:12px;align-items:center">\n        <div style="flex:1">\n          <h2 class="product-name">' + escapeHtml(item.name) + '</h2>\n          <p class="product-price">' + formatINR(item.price) + '</p>\n          <div class="cart-meta" style="display:flex;gap:8px;align-items:center;margin-top:8px">\n            <button type="button" class="btn btn-secondary cart-decr">-</button>\n            <span class="cart-quantity">' + item.quantity + '</span>\n            <button type="button" class="btn btn-secondary cart-incr">+</button>\n            <button type="button" class="btn btn-secondary cart-remove" style="margin-left:12px">Remove</button>\n          </div>\n        </div>\n      </div>';
    return li;
  }

  function escapeHtml(str){ return String(str).replace(/[&<>"'`]/g, function(s){ return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;","`":"&#96;"})[s]; }); }

  function calcSubtotal(cart){
    return cart.reduce(function(sum,item){ return sum + (Number(item.price)||0) * (Number(item.quantity)||0); }, 0);
  }

  function renderCart(){
    var cart = getCart();
    var list = qs('#cart-list');
    list.innerHTML = '';
    if (!cart.length){
      var empty = document.createElement('li');
      empty.className = 'product-card';
      empty.style.padding = '18px';
      empty.textContent = 'Your cart is empty.';
      list.appendChild(empty);
    } else {
      cart.forEach(function(item){ list.appendChild(renderItem(item)); });
    }
    updateSubtotal();
  }

  function updateSubtotal(){
    var cart = getCart();
    var total = calcSubtotal(cart);
    var el = qs('#cart-subtotal');
    if (el) el.textContent = formatINR(total);
  }

  function findIndexById(cart, id){ return cart.findIndex(function(i){ return String(i.id) === String(id); }); }

  // Event delegation for buttons inside cart list
  document.addEventListener('click', function(e){
    var btn;
    if (e.target.matches('.cart-remove')) btn = e.target;
    else if (e.target.matches('.cart-incr')) btn = e.target;
    else if (e.target.matches('.cart-decr')) btn = e.target;
    else return;

    var li = btn.closest('li.cart-item');
    if (!li) return;
    var id = li.dataset.id;
    var cart = getCart();
    var idx = findIndexById(cart, id);
    if (idx === -1) return;

    if (btn.classList.contains('cart-remove')){
      cart.splice(idx,1);
      saveCart(cart);
      renderCart();
      return;
    }

    if (btn.classList.contains('cart-incr')){
      cart[idx].quantity = (Number(cart[idx].quantity)||0) + 1;
      saveCart(cart);
      renderCart();
      return;
    }

    if (btn.classList.contains('cart-decr')){
      var q = Number(cart[idx].quantity)||0;
      if (q <= 1){
        // remove
        cart.splice(idx,1);
      } else {
        cart[idx].quantity = q - 1;
      }
      saveCart(cart);
      renderCart();
      return;
    }
  });

  // On load, render
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderCart);
  else renderCart();

})();
