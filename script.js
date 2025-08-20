
// ===== Data =====
const currency = n => n.toLocaleString('vi-VN') + 'đ';

const MENU = [
  { cat: 'coffee', items: [
    {id:'espresso', name:'Espresso Công Bằng', price:20000},
    {id:'latte', name:'Latte Lắng Nghe', price:28000},
    {id:'cappuccino', name:'Cappuccino Chia Sẻ', price:30000},
    {id:'americano', name:'Americano Tôn Trọng', price:25000},
    {id:'mocha', name:'Mocha Bình Đẳng', price:32000},
  ]},
  { cat: 'tea', items: [
    {id:'matcha_latte', name:'Matcha Latte Bình Tĩnh', price:32000},
    {id:'tra_sua', name:'Trà Sữa Công Lý', price:28000},
    {id:'tra_xanh', name:'Trà Xanh Cân Bằng', price:25000},
    {id:'tra_dao', name:'Trà Đào Đồng Hành', price:30000},
  ]},
  { cat: 'signature', items: [
    {id:'caramel', name:'Caramel Kết Nối', price:32000},
    {id:'cold_brew', name:'Cold Brew Tự Do', price:30000},
  ]},
  { cat: 'dessert', items: [
    {id:'brownie', name:'Brownie Công Lý', price:20000},
    {id:'cheesecake', name:'Cheesecake Đồng Hành', price:25000},
    {id:'croissant', name:'Croissant Chia Sẻ', price:18000},
    {id:'muffin', name:'Muffin Lắng Nghe', price:15000},
  ]},
];

const cart = new Map();

// ===== Render menu =====
function mountMenu(){
  const mount = (id, list)=>{
    const el = document.getElementById(id);
    el.innerHTML = '';
    list.forEach(it=>{
      const li = document.createElement('li');
      li.className = 'menu-row';
      li.innerHTML = `<div>
          <div class="fw-semibold">${it.name}</div>
          <div class="menu-price">${currency(it.price)}</div>
        </div>
        <div class="qty">
          <button aria-label="Giảm" data-action="dec" data-id="${it.id}">−</button>
          <span id="q_${it.id}">0</span>
          <button aria-label="Tăng" data-action="inc" data-id="${it.id}">+</button>
        </div>`;
      el.appendChild(li);
    });
  };
  mount('cat-coffee', MENU.find(c=>c.cat==='coffee').items);
  mount('cat-tea', MENU.find(c=>c.cat==='tea').items);
  mount('cat-signature', MENU.find(c=>c.cat==='signature').items);
  mount('cat-dessert', MENU.find(c=>c.cat==='dessert').items);
}
mountMenu();

// Delegate clicks for qty
document.addEventListener('click', (e)=>{
  const btn = e.target.closest('button[data-action]');
  if(!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;
  const item = MENU.flatMap(c=>c.items).find(i=>i.id===id);
  if(!item) return;

  const old = cart.get(id)||0;
  const next = Math.max(0, old + (action==='inc'?1:-1));
  if(next===0) cart.delete(id); else cart.set(id,next);
  document.getElementById('q_'+id).textContent = next;
  calcSummary();
});

// ===== Promotions =====
function getPromotions(){
  const list = [];
  if(document.getElementById('p_vao_bep').checked) list.push({label:'Anh em vào bếp', percent:10});
  if(document.getElementById('p_noi_tro').value.trim()) list.push({label:'Nam kể việc nội trợ', percent:10});
  if(document.getElementById('p_nam_goi').checked && document.getElementById('p_nu_tra').checked) list.push({label:'Đổi vai: nam gọi, nữ trả', percent:20});
  if(document.getElementById('p_viec_lon').value.trim()) list.push({label:'Nữ kể việc lớn', percent:10});
  if(document.getElementById('p_diem_hs').checked && document.getElementById('p_diem_cao').checked) list.push({label:'Cùng điểm xuất phát', percent:15});
  if(document.getElementById('p_nu_lanh_dao').checked) list.push({label:'Nữ lãnh đạo', percent:10});
  if(document.getElementById('p_tap_de').checked) list.push({label:'Nam hóa thân tạp dề', percent:15});
  if(document.getElementById('p_ung_ho_nam').value.trim()) list.push({label:'Nữ kể chuyện ủng hộ nam', percent:15});
  // sort desc
  list.sort((a,b)=>b.percent - a.percent);
  return list;
}

function subtotalValue(){
  let sum = 0;
  for(const [id,qty] of cart.entries()){
    const item = MENU.flatMap(c=>c.items).find(i=>i.id===id);
    if(item) sum += item.price * qty;
  }
  return sum;
}

function calcSummary(){
  const lines = document.getElementById('orderLines');
  const empty = document.getElementById('emptyOrder');
  lines.innerHTML='';
  cart.size===0 ? empty.classList.remove('d-none') : empty.classList.add('d-none');

  for(const [id,qty] of cart.entries()){
    const item = MENU.flatMap(c=>c.items).find(i=>i.id===id);
    const li = document.createElement('li');
    li.className = 'd-flex justify-content-between';
    li.innerHTML = `<span>${item.name} × ${qty}</span><span>${currency(item.price*qty)}</span>`;
    lines.appendChild(li);
  }

  const sub = subtotalValue();
  const promos = getPromotions();
  let percent = 0;
  if(promos.length){
    const onlyHighest = document.getElementById('onlyHighest').checked;
    if(onlyHighest) percent = promos[0].percent;
    else percent = Math.min(50, promos.reduce((s,p)=>s+p.percent,0));
  }
  const discount = Math.round(sub * percent / 100);
  const total = Math.max(0, sub - discount);

  document.getElementById('subtotal').textContent = currency(sub);
  document.getElementById('discountText').textContent = percent + '%';
  document.getElementById('discountAmount').textContent = currency(discount);
  document.getElementById('total').textContent = currency(total);
}

// Recalc when promo inputs change
document.querySelectorAll('#promo input, #promo textarea').forEach(el=>{
  el.addEventListener('input', calcSummary);
  el.addEventListener('change', calcSummary);
});

// ===== Reservation form =====
document.getElementById('year').textContent = new Date().getFullYear();

document.getElementById('resvForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const resv = {
    name: document.getElementById('r_name').value.trim(),
    phone: document.getElementById('r_phone').value.trim(),
    date: document.getElementById('r_date').value,
    time: document.getElementById('r_time').value,
    guests: +document.getElementById('r_guests').value || 1,
    note: document.getElementById('r_note').value.trim(),
  };
  const sub = subtotalValue();
  const promos = getPromotions();
  const onlyHighest = document.getElementById('onlyHighest').checked;
  const percent = promos.length ? (onlyHighest?promos[0].percent:Math.min(50, promos.reduce((s,p)=>s+p.percent,0))) : 0;
  const discount = Math.round(sub * percent / 100);
  const total = Math.max(0, sub - discount);

  const orderLines = [...cart.entries()].map(([id,qty])=>{
    const item = MENU.flatMap(c=>c.items).find(i=>i.id===id);
    return `- ${item.name} x${qty}`;
  }).join('\\n') || '(Chưa chọn)';

  const summary = `CẢM ƠN BẠN ĐÃ ĐẶT BÀN!\\n\\nKhách: ${resv.name}\\nSĐT: ${resv.phone}\\nThời gian: ${resv.date} ${resv.time}\\nSố khách: ${resv.guests}\\n\\nMón đã chọn:\\n${orderLines}\\n\\nTạm tính: ${currency(sub)}\\nƯu đãi: ${percent}%\\nGiảm: ${currency(discount)}\\nTổng dự kiến: ${currency(total)}\\n\\nGhi chú: ${resv.note||'(Không)'}`;

  alert(summary);
});

// Initial
calcSummary();
