// orachNFT menu app - static WebApp for Vercel
const BOT_USERNAME = "@orachnftbot";
const PROFILE = "@orachxxx";
const SELLER_ADDR = "UQBnfbmVT3qY7PefykAEvfzJhRLq_Yovh4bCC_VukbQ1UouS"; // as provided
const INVOICE_BACKEND = ""; // set to your backend URL for create-invoice

const backBtn = document.getElementById('backBtn');
const buyBtn = document.getElementById('buyBtn');
const sellBtn = document.getElementById('sellBtn');
const giftBtn = document.getElementById('giftBtn');
const connectBtn = document.getElementById('connectBtn');
const outTitle = document.getElementById('outTitle');
const outContent = document.getElementById('outContent');
const profileLink = document.getElementById('profileLink');

profileLink.href = 'https://t.me/' + PROFILE.replace('@','');

backBtn.onclick = () => {
  if(window.Telegram && Telegram.WebApp && Telegram.WebApp.close) {
    Telegram.WebApp.close();
  } else {
    window.history.back();
  }
};

connectBtn.onclick = async () => {
  try {
    if(!window.TonProvider){
      alert('Ton inpage provider not found. Open this WebApp inside Ton-enabled wallet (Tonkeeper) or Telegram Wallet.');
      return;
    }
    const provider = new TonProvider.TonInpageProvider();
    await provider.request({ method: 'ton_requestAccounts' });
    const accounts = await provider.request({ method: 'ton_getAccounts' });
    if(accounts && accounts.length){
      connectBtn.textContent = 'Підключено: ' + accounts[0];
    } else alert('No accounts found');
  } catch(e){
    console.error(e); alert('Ошибка подключения: ' + (e.message || e));
  }
};

function showPanel(title, html){
  outTitle.textContent = title;
  outContent.innerHTML = html;
}

buyBtn.onclick = () => {
  const html = `
    <div>
      <p>Оберіть спосіб оплати для NFT:</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button id="payTon" class="btn" style="padding:8px">Платіж TON (гаманцем)</button>
        <button id="payStars" class="btn" style="padding:8px">Оплатити Stars (через бот)</button>
        <button id="openBot" class="btn" style="padding:8px">Купити через бот (${BOT_USERNAME})</button>
      </div>
    </div>
  `;
  showPanel('💎 Купити NFT', html);
  setTimeout(()=> {
    document.getElementById('payTon').onclick = payTonFlow;
    document.getElementById('payStars').onclick = payStarsFlow;
    document.getElementById('openBot').onclick = openBotPurchase;
  }, 50);
};

sellBtn.onclick = () => {
  const html = `
    <div>
      <p>Щоб продати NFT — відправте TON покупцю або вкажіть адресу отримувача:</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button id="sellTon" class="btn" style="padding:8px">Надіслати TON (підтвердити платіж)</button>
        <button id="enterAddr" class="btn" style="padding:8px">Ввести адресу продавця</button>
      </div>
    </div>
  `;
  showPanel('💸 Продати NFT', html);
  setTimeout(()=> {
    document.getElementById('sellTon').onclick = sellTonFlow;
    document.getElementById('enterAddr').onclick = enterSellerAddr;
  }, 50);
};

giftBtn.onclick = () => {
  const html = `
    <div>
      <p>Кому хочете подарувати NFT?</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button id="enterUser" class="btn" style="padding:8px">Ввести користувача</button>
        <button id="giftBot" class="btn" style="padding:8px">Створити подарунок через бот</button>
      </div>
    </div>
  `;
  showPanel('🎁 Подарувати', html);
  setTimeout(()=> {
    document.getElementById('enterUser').onclick = enterRecipient;
    document.getElementById('giftBot').onclick = giftViaBot;
  }, 50);
};

// flows
async function payTonFlow(){
  if(!window.TonProvider) { alert('Ton provider not available'); return; }
  try{
    const provider = new TonProvider.TonInpageProvider();
    await provider.request({ method: 'ton_requestAccounts' });
    const accounts = await provider.request({ method: 'ton_getAccounts' });
    const buyer = accounts && accounts[0];
    if(!buyer) { alert('No wallet'); return; }
    const amount = prompt('Сума в TON для оплати:', '1');
    if(!amount) return;
    const valueNano = BigInt(Math.round(parseFloat(amount) * 1e9));
    const tx = { to: SELLER_ADDR, value: valueNano.toString(), data: '' };
    const resp = await provider.request({ method: 'ton_sendTransaction', params: [tx] });
    showPanel('Оплата TON', '<div class="muted">Транзакція відправлена. TX ID: ' + resp + '</div>');
  }catch(e){ console.error(e); alert('Помилка: ' + (e.message || e)); }
}

async function sellTonFlow(){
  if(!window.TonProvider) { alert('Ton provider not available'); return; }
  try{
    const provider = new TonProvider.TonInpageProvider();
    await provider.request({ method: 'ton_requestAccounts' });
    const amount = prompt('Сума, яку має заплатити покупець (TON):', '1');
    const receiver = prompt('Адреса отримувача (EQ...):', SELLER_ADDR);
    if(!amount || !receiver) return;
    const valueNano = BigInt(Math.round(parseFloat(amount) * 1e9));
    const tx = { to: receiver, value: valueNano.toString(), data: '' };
    const resp = await provider.request({ method: 'ton_sendTransaction', params: [tx] });
    showPanel('Продаж — платіж відправлено', '<div class="muted">TX ID: ' + resp + '</div>');
  }catch(e){ console.error(e); alert('Помилка: ' + (e.message || e)); }
}

function enterSellerAddr(){
  const addr = prompt('Введіть TON-адресу отримувача (EQ...):', SELLER_ADDR);
  if(addr) showPanel('Адреса продавця', '<div class="muted">Отримано: ' + addr + '</div>');
}

function enterRecipient(){
  const user = prompt('Введіть @username або TON-адресу отримувача:', '@');
  if(user) showPanel('Подарунок', '<div class="muted">Подарунок буде надіслано: ' + user + '</div>');
}

function giftViaBot(){
  const payload = encodeURIComponent('gift|' + PROFILE);
  const link = 'https://t.me/' + BOT_USERNAME.replace('@','') + '?start=' + payload;
  if(window.Telegram && Telegram.WebApp && Telegram.WebApp.openUrl){
    Telegram.WebApp.openUrl(link);
  } else {
    window.open(link, '_blank');
  }
  showPanel('Подарунок', '<div class="muted">Відкрито чат з ботом для створення подарунку.</div>');
}

async function payStarsFlow(){
  if(!INVOICE_BACKEND){
    showPanel('Оплата Stars', '<div class="muted">Щоб оплатити зірками, потрібен бекенд і бот. Див. README.</div>');
    return;
  }
  try{
    const res = await fetch(INVOICE_BACKEND + '/create-invoice', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ bot_username: BOT_USERNAME, item_id: 'nft_buy', title: 'NFT Purchase', price_stars: 1 }) });
    if(!res.ok) throw new Error('invoice creation failed');
    const j = await res.json();
    const invoiceUrl = j.invoice_url;
    if(window.Telegram && Telegram.WebApp && Telegram.WebApp.openInvoice){
      Telegram.WebApp.openInvoice(invoiceUrl, (status) => { showPanel('Оплата Stars', '<div class="muted">Invoice status: ' + JSON.stringify(status) + '</div>'); });
    } else window.open(invoiceUrl, '_blank');
  }catch(e){
    console.error(e); showPanel('Оплата Stars', '<div class="muted">Помилка створення інвойсу: ' + e.message + '</div>');
  }
}

function openBotPurchase(){
  const payload = encodeURIComponent('buy|' + PROFILE);
  const link = 'https://t.me/' + BOT_USERNAME.replace('@','') + '?start=' + payload;
  if(window.Telegram && Telegram.WebApp && Telegram.WebApp.openUrl){
    Telegram.WebApp.openUrl(link);
  } else {
    window.open(link, '_blank');
  }
  showPanel('Купівля через бот', '<div class="muted">Відкрито чат з ботом для покупки.</div>');
}

function renderInitial(){
  showPanel('Вибране', '<div class="muted">Оберіть дію у меню.</div>');
}
renderInitial();
