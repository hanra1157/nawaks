// Ganti dengan data project Supabase kamu
const SB_URL = "https://PROJECT_URL.supabase.co";
const SB_KEY = "YOUR_ANON_KEY";
const _supabase = supabase.createClient(SB_URL, SB_KEY);

let cart = [];
let menuData = [];

async function init() {
    const { data: menus } = await _supabase.from('menus').select('*');
    const { data: sales } = await _supabase.from('sales').select('*').order('created_at', {ascending: false});
    
    menuData = menus || [];
    renderMenus(menuData);
    renderReport(sales || []);
}

function renderMenus(data) {
    const container = document.getElementById('view-pos');
    container.innerHTML = data.map(m => `
        <button onclick="addToCart(${m.id})" class="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-md hover:border-amber-200 text-left transition-all active:scale-95">
            <div class="bg-amber-50 w-10 h-10 rounded-full flex items-center justify-center mb-4 text-amber-600 font-bold">＋</div>
            <p class="font-bold text-slate-800 leading-tight">${m.name}</p>
            <p class="text-amber-600 font-black mt-1">Rp ${m.price.toLocaleString()}</p>
        </button>
    `).join('');
}

function addToCart(id) {
    const item = menuData.find(m => m.id === id);
    cart.push(item);
    updateUI();
}

function updateUI() {
    const bar = document.getElementById('payment-bar');
    if(cart.length > 0) {
        bar.classList.remove('hidden');
        const total = cart.reduce((a, b) => a + b.price, 0);
        document.getElementById('item-count').innerText = cart.length + " Items";
        document.getElementById('cart-total').innerText = "Rp " + total.toLocaleString();
    } else { bar.classList.add('hidden'); }
}

async function checkout(method) {
    const total = cart.reduce((a, b) => a + b.price, 0);
    const { error } = await _supabase.from('sales').insert([{ total, method, items: cart }]);
    if(!error) {
        cart = [];
        updateUI();
        init();
        alert("Success! Data Sync ke Cloud.");
    }
}

function renderReport(data) {
    const list = document.getElementById('sales-list');
    let dailyRev = 0;
    list.innerHTML = data.map(s => {
        dailyRev += s.total;
        return `
        <div class="bg-white p-5 rounded-3xl border border-slate-100 flex justify-between items-center shadow-sm">
            <div>
                <p class="font-black text-slate-800 text-sm">${s.method} Payment</p>
                <p class="text-[10px] text-slate-400 font-bold uppercase">${new Date(s.created_at).toLocaleTimeString()}</p>
            </div>
            <p class="font-black text-green-600">Rp ${s.total.toLocaleString()}</p>
        </div>`;
    }).join('');
    document.getElementById('total-revenue').innerText = "Rp " + dailyRev.toLocaleString();
}

function changeTab(t) {
    const pos = document.getElementById('view-pos');
    const rep = document.getElementById('view-report');
    if(t === 'pos') {
        pos.classList.remove('hidden'); rep.classList.add('hidden');
    } else {
        pos.classList.add('hidden'); rep.classList.remove('hidden');
    }
}

init();
