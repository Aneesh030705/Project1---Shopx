// Admin page logic: modal open/close, product CRUD, dropzone image -> Base64
(function () {
  // Silent admin-only guard: if missing token or role !== 'admin', redirect to login
  try {
    var __token = localStorage.getItem('token')
    var __role = localStorage.getItem('role')
    if (!__token || String(__role) !== 'admin') {
      location.replace('login.html')
      return
    }
  } catch (e) {
    try { location.replace('login.html') } catch (err) { location.href = 'login.html' }
    return
  }
  const storageKey = 'products'

  // Elements
  const addBtn = document.getElementById('add-product-btn')
  const modal = document.getElementById('product-modal')
  const modalCancel = document.getElementById('modal-cancel')
  const modalSave = document.getElementById('modal-save')
  const form = document.getElementById('product-form')
  const pId = document.getElementById('p-id')
  const pName = document.getElementById('p-name')
  const pPrice = document.getElementById('p-price')
  const pStock = document.getElementById('p-stock')
  const pDesc = document.getElementById('p-desc')
  const fileInput = document.getElementById('p-image-input')
  const dropzone = document.getElementById('image-dropzone')
  const dzPreview = document.getElementById('dz-preview')
  const dzImg = document.getElementById('dz-img')
  const dzFilename = document.getElementById('dz-filename')
  const dzRemove = document.getElementById('dz-remove')
  const dzReplace = document.getElementById('dz-replace')
  const dzConfirm = document.getElementById('dz-confirm')
  const dzZoomIn = document.getElementById('dz-zoom-in')
  const dzZoomOut = document.getElementById('dz-zoom-out')
  const dzReset = document.getElementById('dz-reset-zoom')
  const tbody = document.getElementById('products-tbody')

  let currentImage = null // base64 string
  let imageConfirmed = false
  let zoom = 1
  const ZOOM_STEP = 0.1
  const ZOOM_MIN = 0.2
  const ZOOM_MAX = 2.0

  async function fetchProducts() {
    try {
      const res = await fetch('http://localhost:5000/api/products')
      if (!res.ok) return []
      return await res.json()
    } catch (e) { return [] }
  }

  function idFor(p){ return p._id || p.id || '' }

  async function renderProducts() {
    const products = await fetchProducts()
    tbody.innerHTML = ''
    if (!products || !products.length) {
      tbody.innerHTML = '<tr><td colspan="3" style="padding:12px;opacity:0.7">No products yet.</td></tr>'
      return
    }

    products.forEach(p => {
      const tr = document.createElement('tr')
      tr.innerHTML = `
        <td style="padding:8px;vertical-align:middle">
          <div style="display:flex;align-items:center;gap:12px">
            <div style="width:48px;height:48px;border-radius:8px;overflow:hidden;background:#222;flex:0 0 48px">
              ${p.image ? `<img src="${p.image}" style="width:100%;height:100%;object-fit:cover" alt="${escapeHtml(p.name)}">` : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;color:rgba(255,255,255,0.25)">No</div>`}
            </div>
            <div>
              <div style="font-weight:600">${escapeHtml(p.name)}</div>
              <div style="font-size:0.85rem;opacity:0.8">${escapeHtml(p.description || '')}</div>
            </div>
          </div>
        </td>
        <td style="padding:8px">₹ ${Number(p.price).toLocaleString()}</td>
        <td style="padding:8px">${escapeHtml(p.stock || '')}</td>
      `

      tr.addEventListener('click', () => openEditModal(idFor(p)))
      tbody.appendChild(tr)
    })
  }

  function escapeHtml(s) {
    if (!s && s !== 0) return ''
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]))
  }

  // Modal controls
  function openModal() {
    modal.style.display = 'block'
  }

  function closeModal() {
    modal.style.display = 'none'
    resetForm()
  }

  function resetForm() {
    form.reset()
    pId.value = ''
    currentImage = null
    dzPreview.style.display = 'none'
    dzImg.src = ''
    imageConfirmed = false
    if (dzConfirm) { dzConfirm.disabled = true; dzConfirm.innerText = 'Confirm' }
    if (modalSave) modalSave.disabled = false
    // reset zoom
    zoom = 1
    if (dzImg) { dzImg.style.transform = 'scale(1)'; dzImg.style.transition = 'transform .12s ease' }
    if (dzFilename) { dzFilename.style.display = 'none'; dzFilename.textContent = '' }
    if (dzZoomIn) dzZoomIn.disabled = true
    if (dzZoomOut) dzZoomOut.disabled = true
    if (dzReset) dzReset.disabled = true
  }

  function openAddModal() {
    pId.value = ''
    pName.value = ''
    pPrice.value = ''
    pStock.value = 'In stock'
    pDesc.value = ''
    currentImage = null
    dzPreview.style.display = 'none'
    imageConfirmed = false
    if (dzConfirm) { dzConfirm.disabled = true; dzConfirm.innerText = 'Confirm' }
    // If user will add an image, Save should be disabled until they Confirm it
    if (modalSave) modalSave.disabled = false
    // reset zoom
    zoom = 1
    if (dzImg) dzImg.style.transform = 'scale(1)'
    if (dzFilename) { dzFilename.style.display = 'none'; dzFilename.textContent = '' }
    if (dzZoomIn) dzZoomIn.disabled = true
    if (dzZoomOut) dzZoomOut.disabled = true
    if (dzReset) dzReset.disabled = true
    openModal()
  }

  function openEditModal(id) {
    fetch('http://localhost:5000/api/products').then(function(r){
      return r.ok ? r.json() : []
    }).then(function(list){
      var p = (list||[]).find(function(x){ return String(x._id||x.id) === String(id); });
      if (!p) return
      pId.value = id
      pName.value = p.name || ''
      pPrice.value = p.price || ''
      pStock.value = p.stock || 'In stock'
      pDesc.value = p.description || ''
      if (p.image) {
        currentImage = p.image
        dzImg.src = p.image
        dzPreview.style.display = 'flex'
        imageConfirmed = true
        if (dzConfirm) { dzConfirm.disabled = true; dzConfirm.innerText = 'Confirmed' }
        dropzone.classList.add('dz-confirmed')
        if (modalSave) modalSave.disabled = false
        // reset zoom when editing
        zoom = 1
        if (dzImg) dzImg.style.transform = 'scale(1)'
        // show thumbnail (existing) and enable zoom
        if (dzImg) dzImg.style.display = 'block'
        if (dzFilename) { dzFilename.style.display = 'none'; dzFilename.textContent = '' }
        if (dzZoomIn) dzZoomIn.disabled = false
        if (dzZoomOut) dzZoomOut.disabled = false
        if (dzReset) dzReset.disabled = false
      } else {
        currentImage = null
        dzPreview.style.display = 'none'
        dzImg.src = ''
        imageConfirmed = false
        if (dzConfirm) { dzConfirm.disabled = true; dzConfirm.innerText = 'Confirm' }
        dropzone.classList.remove('dz-confirmed')
        if (modalSave) modalSave.disabled = false
      }
      openModal()
    }).catch(function(){ return })
  }

  // Save handler
  function handleSave() {
    var id = pId.value || ''
    var product = {
      name: pName.value.trim(),
      price: Number(pPrice.value) || 0,
      stock: pStock.value,
      description: pDesc.value.trim(),
      image: currentImage
    }

    var token = localStorage.getItem('token') || ''
    // If editing existing product: delete it first (backend has no PUT)
    var doPost = function(){
      fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
        body: JSON.stringify(product)
      }).then(function(res){
        if (!res.ok) return res.text().then(function(t){ throw new Error(t||'Save failed') })
        return res.json()
      }).then(function(){ renderProducts(); closeModal(); }).catch(function(e){ closeModal(); console.error(e); });
    }

    if (id) {
      // attempt delete then post
      fetch('http://localhost:5000/api/products/' + encodeURIComponent(id), { method: 'DELETE', headers: { 'Authorization': 'Bearer ' + token } })
        .then(function(){ doPost() }).catch(function(){ doPost() })
    } else {
      doPost()
    }
  }

  // Dropzone + file input
  function handleFiles(files) {
    const file = files && files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = function (e) {
      currentImage = e.target.result
      dzImg.src = currentImage
      dzPreview.style.display = 'flex'
      // Auto-confirm the image so Save is enabled immediately
      imageConfirmed = true
      if (dzConfirm) { dzConfirm.disabled = true; dzConfirm.innerText = 'Confirmed'; dzConfirm.style.display = 'none' }
      dropzone.classList.add('dz-confirmed')
      if (modalSave) modalSave.disabled = false
      // reset zoom when a new image is loaded
      zoom = 1
      if (dzImg) dzImg.style.transform = 'scale(1)'
      // show thumbnail and hide filename
      if (dzFilename) { dzFilename.textContent = file.name || 'selected image'; dzFilename.style.display = 'none' }
      if (dzImg) dzImg.style.display = 'block'
      if (dzZoomIn) dzZoomIn.disabled = false
      if (dzZoomOut) dzZoomOut.disabled = false
      if (dzReset) dzReset.disabled = false
    }
    reader.readAsDataURL(file)
  }

  // Event wiring
  addBtn.addEventListener('click', (e) => {
    e.preventDefault()
    openAddModal()
  })

  modalCancel.addEventListener('click', (e) => {
    e.preventDefault()
    closeModal()
  })

  modalSave.addEventListener('click', (e) => {
    e.preventDefault()
    handleSave()
  })

  // File input change
  fileInput.addEventListener('change', (e) => {
    handleFiles(e.target.files)
  })

  // Dropzone interactions
  dropzone.addEventListener('click', () => fileInput.click())
  dropzone.addEventListener('dragover', (e) => {
    e.preventDefault()
    dropzone.classList.add('dz-dragover')
  })
  dropzone.addEventListener('dragleave', (e) => {
    dropzone.classList.remove('dz-dragover')
  })
  dropzone.addEventListener('drop', (e) => {
    e.preventDefault()
    dropzone.classList.remove('dz-dragover')
    const dt = e.dataTransfer
    if (dt && dt.files && dt.files.length) {
      handleFiles(dt.files)
    }
  })

  dzRemove.addEventListener('click', (e) => {
    e.preventDefault()
    currentImage = null
    dzImg.src = ''
    dzPreview.style.display = 'none'
    fileInput.value = ''
    imageConfirmed = false
    if (dzConfirm) { dzConfirm.disabled = true; dzConfirm.innerText = 'Confirm' }
    dropzone.classList.remove('dz-confirmed')
    if (modalSave) modalSave.disabled = false
    if (dzFilename) { dzFilename.style.display = 'none'; dzFilename.textContent = '' }
    if (dzImg) dzImg.style.display = 'none'
    if (dzZoomIn) dzZoomIn.disabled = true
    if (dzZoomOut) dzZoomOut.disabled = true
    if (dzReset) dzReset.disabled = true
  })

  dzReplace.addEventListener('click', (e) => {
    e.preventDefault()
    fileInput.click()
  })

  if (dzConfirm) {
    dzConfirm.addEventListener('click', (e) => {
      e.preventDefault()
      if (!currentImage) return
      imageConfirmed = true
      dzConfirm.disabled = true
      dzConfirm.innerText = 'Confirmed'
      dropzone.classList.add('dz-confirmed')
      if (modalSave) modalSave.disabled = false
      // reveal the image thumbnail and hide filename
      if (dzImg) dzImg.style.display = 'block'
      if (dzFilename) dzFilename.style.display = 'none'
      // enable zoom controls
      if (dzZoomIn) dzZoomIn.disabled = false
      if (dzZoomOut) dzZoomOut.disabled = false
      if (dzReset) dzReset.disabled = false
    })
  }

  // Zoom controls
  function applyZoom() {
    if (!dzImg) return
    const z = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, zoom))
    dzImg.style.transform = `scale(${z})`
    dzImg.style.transition = 'transform .12s ease'
  }

  if (dzZoomIn) dzZoomIn.addEventListener('click', (e) => { e.preventDefault(); zoom = Math.min(ZOOM_MAX, zoom + ZOOM_STEP); applyZoom() })
  if (dzZoomOut) dzZoomOut.addEventListener('click', (e) => { e.preventDefault(); zoom = Math.max(ZOOM_MIN, zoom - ZOOM_STEP); applyZoom() })
  if (dzReset) dzReset.addEventListener('click', (e) => { e.preventDefault(); zoom = 1; applyZoom() })

  // keyboard shortcuts when modal is open: Ctrl + '-' / Ctrl + '+' / Ctrl + '0'
  document.addEventListener('keydown', (e) => {
    if (modal.style.display !== 'block') return
    if (!e.ctrlKey) return
    if (e.key === '-' || e.key === '_') { e.preventDefault(); zoom = Math.max(ZOOM_MIN, zoom - ZOOM_STEP); applyZoom() }
    if (e.key === '=' || e.key === '+') { e.preventDefault(); zoom = Math.min(ZOOM_MAX, zoom + ZOOM_STEP); applyZoom() }
    if (e.key === '0') { e.preventDefault(); zoom = 1; applyZoom() }
  })

  // Init
  ;(function init() {
    renderProducts()
  })()

})()

