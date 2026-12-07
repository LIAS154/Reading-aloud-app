const synth = window.speechSynthesis;
const textInput = document.getElementById('textInput');
const charCount = document.getElementById('charCount');
const voiceSelect = document.getElementById('voiceSelect');
const rateRange = document.getElementById('rateRange');
const pitchRange = document.getElementById('pitchRange');
const volumeRange = document.getElementById('volumeRange');
const rateVal = document.getElementById('rateVal');
const pitchVal = document.getElementById('pitchVal');
const volumeVal = document.getElementById('volumeVal');
const favList = document.getElementById('favList');
const themeToggle = document.getElementById('themeToggle');

let voices = [];
let favorites = JSON.parse(localStorage.getItem('tts_favorites') || '[]');

// テーマ設定の読み込み
const savedTheme = localStorage.getItem('tts_theme') || 'light';
if (savedTheme === 'dark') {
  document.documentElement.setAttribute('data-theme', 'dark');
  themeToggle.textContent = '☀️ ライトモード';
}

themeToggle.addEventListener('click', () => {
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  if (isDark) {
    document.documentElement.removeAttribute('data-theme');
    themeToggle.textContent = '🌙 ダークモード';
    localStorage.setItem('tts_theme', 'light');
  } else {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeToggle.textContent = '☀️ ライトモード';
    localStorage.setItem('tts_theme', 'dark');
  }
});

// 音声リストの取得
function populateVoices() {
  voices = synth.getVoices();
  voiceSelect.innerHTML = '';
  const sortedVoices = [...voices].sort((a, b) => {
    const aJa = a.lang.includes('ja') ? -1 : 1;
    const bJa = b.lang.includes('ja') ? -1 : 1;
    return aJa - bJa;
  });

  sortedVoices.forEach((voice) => {
    const option = document.createElement('option');
    option.textContent = `${voice.name} (${voice.lang})`;
    option.value = voice.name;
    voiceSelect.appendChild(option);
  });
}

populateVoices();
if (speechSynthesis.onvoiceschanged !== undefined) {
  speechSynthesis.onvoiceschanged = populateVoices;
}

// 文字数カウント
textInput.addEventListener('input', () => {
  charCount.textContent = `${textInput.value.length} 文字`;
});

// スライダー表示更新
rateRange.addEventListener('input', () => rateVal.textContent = Number(rateRange.value).toFixed(1));
pitchRange.addEventListener('input', () => pitchVal.textContent = Number(pitchRange.value).toFixed(1));
volumeRange.addEventListener('input', () => volumeVal.textContent = Number(volumeRange.value).toFixed(1));

// 読み上げ実行
function speak(text) {
  if (!text.trim()) return;
  synth.cancel();

  const utterThis = new SpeechSynthesisUtterance(text);
  const selectedVoice = voices.find(v => v.name === voiceSelect.value);
  if (selectedVoice) utterThis.voice = selectedVoice;

  utterThis.rate = parseFloat(rateRange.value);
  utterThis.pitch = parseFloat(pitchRange.value);
  utterThis.volume = parseFloat(volumeRange.value);

  synth.speak(utterThis);
}

document.getElementById('playBtn').addEventListener('click', () => speak(textInput.value));
document.getElementById('pauseBtn').addEventListener('click', () => { if (synth.speaking) synth.pause(); });
document.getElementById('resumeBtn').addEventListener('click', () => { if (synth.paused) synth.resume(); });
document.getElementById('stopBtn').addEventListener('click', () => synth.cancel());

document.getElementById('clearTextBtn').addEventListener('click', () => {
  textInput.value = '';
  charCount.textContent = '0 文字';
  synth.cancel();
});

// 定型文の描画と保存
function renderFavorites() {
  favList.innerHTML = '';
  if (favorites.length === 0) {
    favList.innerHTML = '<div class="empty-msg">登録された定型文はありません。上の「★ 定型文に保存」から追加できます。</div>';
    return;
  }

  favorites.forEach((text, index) => {
    const item = document.createElement('div');
    item.className = 'fav-item';

    const span = document.createElement('span');
    span.className = 'fav-text';
    span.textContent = text;
    span.title = 'クリックで入力欄にセットして再生';
    span.addEventListener('click', () => {
      textInput.value = text;
      charCount.textContent = `${text.length} 文字`;
      speak(text);
    });

    const actions = document.createElement('div');
    actions.className = 'fav-actions';

    const playBtn = document.createElement('button');
    playBtn.className = 'btn-outline';
    playBtn.textContent = '▶';
    playBtn.addEventListener('click', () => speak(text));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-outline';
    delBtn.textContent = '削除';
    delBtn.addEventListener('click', () => {
      favorites.splice(index, 1);
      localStorage.setItem('tts_favorites', JSON.stringify(favorites));
      renderFavorites();
    });

    actions.appendChild(playBtn);
    actions.appendChild(delBtn);
    item.appendChild(span);
    item.appendChild(actions);
    favList.appendChild(item);
  });
}

document.getElementById('saveFavBtn').addEventListener('click', () => {
  const text = textInput.value.trim();
  if (!text) return;
  if (!favorites.includes(text)) {
    favorites.unshift(text);
    localStorage.setItem('tts_favorites', JSON.stringify(favorites));
    renderFavorites();
  }
});

renderFavorites();
