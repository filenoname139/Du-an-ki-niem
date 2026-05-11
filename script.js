// ===================== PHOTO =====================
function showPhoto(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
        document.getElementById('photo-placeholder').style.display = 'none';
        const img = document.getElementById('photo-display');
        img.src = ev.target.result;
        img.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

// ===================== COUNTDOWN =====================
let countdownInterval;

function updateCountdown() {
    const val = document.getElementById('grad-date').value;
    if (!val) return;
    if (countdownInterval) clearInterval(countdownInterval);

    function tick() {
        const now = new Date();
        const target = new Date(val + 'T00:00:00');
        const diff = target - now;

        if (diff <= 0) {
            ['cd-days', 'cd-hours', 'cd-mins', 'cd-secs'].forEach(id => {
                document.getElementById(id).textContent = '00';
            });
            clearInterval(countdownInterval);
            return;
        }

        const d = Math.floor(diff / 86400000);
        const h = Math.floor((diff % 86400000) / 3600000);
        const m = Math.floor((diff % 3600000) / 60000);
        const s = Math.floor((diff % 60000) / 1000);

        document.getElementById('cd-days').textContent = String(d).padStart(2, '0');
        document.getElementById('cd-hours').textContent = String(h).padStart(2, '0');
        document.getElementById('cd-mins').textContent = String(m).padStart(2, '0');
        document.getElementById('cd-secs').textContent = String(s).padStart(2, '0');
    }

    tick();
    countdownInterval = setInterval(tick, 1000);
}

// Set default date (2 months from now)
const defaultDate = new Date();
defaultDate.setMonth(defaultDate.getMonth() + 2);
const dd = String(defaultDate.getDate()).padStart(2, '0');
const mm = String(defaultDate.getMonth() + 1).padStart(2, '0');
const yyyy = defaultDate.getFullYear();
document.getElementById('grad-date').value = `2026-05-29`;
updateCountdown();

// ===================== MESSAGES =====================
let selectedEmoji = '🌸';

const avatarColors = [
    'linear-gradient(135deg,#ff6b9d22,#ff6b9d44)',
    'linear-gradient(135deg,#a855f722,#a855f744)',
    'linear-gradient(135deg,#60a5fa22,#60a5fa44)',
    'linear-gradient(135deg,#34d39922,#34d39944)',
    'linear-gradient(135deg,#fbbf2422,#fbbf2444)',
];

function selectEmoji(btn) {
    document.querySelectorAll('.emoji-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedEmoji = btn.dataset.emoji;
}

function addMessage() {
    const name = document.getElementById('msg-name').value.trim();
    const role = document.getElementById('msg-role').value.trim();
    const text = document.getElementById('msg-text').value.trim();

    if (!name || !text) {
        showToast('⚠️ Điền tên và lời nhắn nha!');
        return;
    }

    const card = document.createElement('div');
    card.className = 'msg-card';
    const colorIdx = Math.floor(Math.random() * avatarColors.length);

    card.innerHTML = `
    <div class="msg-avatar" style="background:${avatarColors[colorIdx]}">${selectedEmoji}</div>
    <div class="msg-name">${escHtml(name)}</div>
    <div class="msg-role">${escHtml(role || 'Học sinh')}</div>
    <div class="msg-text">${escHtml(text)}</div>
    <div class="msg-quote">"</div>
  `;

    document.getElementById('messages-grid').appendChild(card);

    document.getElementById('msg-name').value = '';
    document.getElementById('msg-role').value = '';
    document.getElementById('msg-text').value = '';

    showToast('💌 Đã gửi lời nhắn!');
}

function escHtml(s) {
    return s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// ===================== VOTE =====================
const categories = [
    {
        title: '😂 Hài hước nhất lớp',
        options: ['Lê Thái An', 'Nguyễn Ngọc Anh'],
        votes: [12, 8, 15, 0],
    },
    {
        title: '📚 Chăm học nhất',
        options: ['Minh Anh', 'Quốc Hùng', 'Thu Hà', 'Thêm tên...'],
        votes: [20, 14, 18, 0],
    },
    {
        title: '🎨 Tài năng nhất',
        options: ['Khánh Linh', 'Văn Tú', 'Bảo Châu', 'Thêm tên...'],
        votes: [9, 11, 7, 0],
    },
    {
        title: '💪 Thể thao nhất',
        options: ['Minh Khoa', 'Hữu Đức', 'Tuấn Anh', 'Thêm tên...'],
        votes: [13, 10, 16, 0],
    },
];

const userVotes = {};

function renderVotes() {
    const grid = document.getElementById('vote-grid');
    grid.innerHTML = '';

    categories.forEach((cat, ci) => {
        const total = cat.votes.reduce((a, b) => a + b, 0) || 1;

        const card = document.createElement('div');
        card.className = 'vote-card';
        card.innerHTML = `
      <div class="vote-title">${cat.title}</div>
      <div class="vote-options" id="vote-cat-${ci}"></div>
    `;
        grid.appendChild(card);

        const container = card.querySelector(`#vote-cat-${ci}`);

        cat.options.forEach((opt, oi) => {
            const pct = Math.round((cat.votes[oi] / total) * 100);
            const voted = userVotes[ci] === oi;

            const btn = document.createElement('button');
            btn.className = 'vote-option' + (voted ? ' voted' : '');
            btn.innerHTML = `
        <span>${opt}</span>
        <div class="vote-bar-wrap">
          <span class="vote-pct">${pct}%</span>
          <div class="vote-bar">
            <div class="vote-fill" style="width:${pct}%"></div>
          </div>
        </div>
      `;
            btn.onclick = () => {
                if (userVotes[ci] !== undefined) {
                    showToast('Bạn đã bình chọn rồi! 😊');
                    return;
                }
                cat.votes[oi]++;
                userVotes[ci] = oi;
                renderVotes();
                showToast('🏆 Đã bình chọn!');
            };

            container.appendChild(btn);
        });
    });
}

renderVotes();

// ===================== TOAST =====================
function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2500);
}