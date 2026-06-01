// =========================================================================
// SETUP API CREDENTIALS ZENNVGPT
// =========================================================================
const OPENROUTER_API_KEY = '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'; 
const TAVILY_API_KEY = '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';

// Core UI DOM Elements
const chatBox = document.getElementById('chatBox');
const userInput = document.getElementById('userInput');
const sendBtn = document.getElementById('sendBtn');
const useWebSearch = document.getElementById('useWebSearch');
const newChatBtn = document.getElementById('newChatBtn');

// Mobile Responsive Elements
const sidebar = document.getElementById('sidebar');
const toggleSidebar = document.getElementById('toggleSidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');

// DOM Elements Separated Tabs Auth System
const authOverlay = document.getElementById('authOverlay');
const tabLoginBtn = document.getElementById('tabLoginBtn');
const tabRegisterBtn = document.getElementById('tabRegisterBtn');
const authSubtitle = document.getElementById('authSubtitle');
const authUsername = document.getElementById('authUsername');
const authPassword = document.getElementById('authPassword');
const authPrimaryBtn = document.getElementById('authPrimaryBtn');

// DOM Elements Clickable Profile Modal System
const profileTrigger = document.getElementById('profileTrigger');
const topBarUsername = document.getElementById('topBarUsername');
const topBarAvatar = document.getElementById('topBarAvatar');
const profileModal = document.getElementById('profileModal');
const closeProfileBtn = document.getElementById('closeProfileBtn');
const modalAvatarPreview = document.getElementById('modalAvatarPreview');
const modalUsernameDisplay = document.getElementById('modalUsernameDisplay');

// DOM Elements Native Gallery File Upload
const choosePhotoBtn = document.getElementById('choosePhotoBtn');
const fileInput = document.getElementById('editAvatarInput');
const saveProfileBtn = document.getElementById('saveProfileBtn');
const logoutBtn = document.getElementById('logoutBtn');

// GLOBAL APPLICATION STATES
let users = JSON.parse(localStorage.getItem('zennv_users')) || [];
let currentUser = localStorage.getItem('zennv_current_user') || null; 
let chats = JSON.parse(localStorage.getItem('zennv_chats')) || [];
let currentChatId = localStorage.getItem('zennv_current_chat_id') || null;
let isLoginMode = true; 
let SelectedBase64Image = ""; // Tampungan temp file gambar album

if (currentChatId && !chats.find(c => c.id === currentChatId)) {
    currentChatId = null;
}

// =========================================================================
// CORE ENGINE SEPARATED AUTENTIKASI (TAB SYSTEM LOGIC)
// =========================================================================
function checkAuthStatus() {
    if (currentUser) {
        if (authOverlay) authOverlay.classList.add('hidden');
        
        const activeUserData = users.find(u => u.username.toLowerCase() === currentUser.toLowerCase());
        const userAvatar = (activeUserData && activeUserData.avatar) ? activeUserData.avatar : `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser}`;
        
        if (topBarUsername) topBarUsername.innerText = currentUser;
        if (topBarAvatar) topBarAvatar.src = userAvatar;
        if (modalUsernameDisplay) modalUsernameDisplay.innerText = currentUser;
        if (modalAvatarPreview) modalAvatarPreview.src = userAvatar;

        renderHistory();
        if (!currentChatId) showWelcomeScreen();
        else switchChat(currentChatId);
    } else {
        if (authOverlay) authOverlay.classList.remove('hidden');
    }
}

if (tabLoginBtn && tabRegisterBtn) {
    tabLoginBtn.addEventListener('click', () => {
        isLoginMode = true;
        tabLoginBtn.classList.add('active');
        tabRegisterBtn.classList.remove('active');
        authSubtitle.innerText = "Masuk untuk melanjutkan ke obrolan premium";
        authPrimaryBtn.innerText = "Masuk Sistem";
    });

    tabRegisterBtn.addEventListener('click', () => {
        isLoginMode = false;
        tabRegisterBtn.classList.add('active');
        tabLoginBtn.classList.remove('active');
        authSubtitle.innerText = "Buat database akun ZennvGPT lokal baru Anda";
        authPrimaryBtn.innerText = "Daftar Akun Baru";
    });
}

if (authPrimaryBtn) {
    authPrimaryBtn.addEventListener('click', () => {
        const username = authUsername.value.trim();
        const password = authPassword.value.trim();
        
        if (!username || !password) {
            alert("Username dan Password wajib diisi bray!");
            return;
        }
        
        if (isLoginMode) {
            const userFound = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
            if (userFound) {
                currentUser = userFound.username;
                localStorage.setItem('zennv_current_user', currentUser);
                currentChatId = null; 
                checkAuthStatus();
            } else {
                alert("Kombinasi Akun Salah! Periksa kembali bray.");
            }
        } else {
            const userExists = users.find(u => u.username.toLowerCase() === username.toLowerCase());
            if (userExists) {
                alert("Username sudah terpakai bray, pakai nama unik lain!");
                return;
            }
            
            users.push({ username: username, password: password, avatar: "" });
            localStorage.setItem('zennv_users', JSON.stringify(users));
            alert("Registrasi sukses! Silakan klik tab Login bray.");
            tabLoginBtn.click();
            authUsername.value = username;
            authPassword.value = '';
        }
    });
}

// =========================================================================
// FITUR INTERAKTIF BUKA ALBUM / GALERI HP (BASE64 SAVE ENGINE)
// =========================================================================
if (profileTrigger && profileModal) {
    profileTrigger.addEventListener('click', () => {
        profileModal.classList.add('active');
        SelectedBase64Image = ""; 
    });
}

if (closeProfileBtn && profileModal) {
    closeProfileBtn.addEventListener('click', () => {
        profileModal.classList.remove('active');
    });
}

if (choosePhotoBtn && fileInput) {
    choosePhotoBtn.addEventListener('click', () => {
        fileInput.click();
    });

    fileInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                SelectedBase64Image = event.target.result; 
                if (modalAvatarPreview) modalAvatarPreview.src = SelectedBase64Image; 
            };
            reader.readAsDataURL(file);
        }
    });
}

if (saveProfileBtn) {
    saveProfileBtn.addEventListener('click', () => {
        const userIndex = users.findIndex(u => u.username.toLowerCase() === currentUser.toLowerCase());
        
        if (userIndex !== -1) {
            if (SelectedBase64Image !== "") {
                users[userIndex].avatar = SelectedBase64Image;
                localStorage.setItem('zennv_users', JSON.stringify(users));
                
                if (topBarAvatar) topBarAvatar.src = SelectedBase64Image;
                alert("Foto profil berhasil diperbarui dari galeri HP lu bray!");
                if (profileModal) profileModal.classList.remove('active');
            } else {
                alert("Lu belum membuka album dan memilih foto baru bray!");
            }
        }
    });
}

function logoutUser() {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    localStorage.removeItem('zennv_current_user');
    localStorage.removeItem('zennv_current_chat_id');
    currentUser = null;
    currentChatId = null;
    if (chatBox) chatBox.innerHTML = '';
    if (authUsername) authUsername.value = '';
    if (authPassword) authPassword.value = '';
    if (profileModal) profileModal.classList.remove('active');
    
    if (window.location.pathname.includes('chat.html')) {
        window.location.href = 'index.html';
    } else {
        checkAuthStatus();
    }
}
if (logoutBtn) logoutBtn.addEventListener('click', logoutUser);

// =========================================================================
// ENGINE UTAMA OBROLAN DATA CHAT
// =========================================================================
if (toggleSidebar && sidebar && sidebarOverlay) {
    toggleSidebar.addEventListener('click', () => {
        sidebar.classList.add('active');
        sidebarOverlay.style.display = 'block';
        setTimeout(() => sidebarOverlay.style.opacity = '1', 10);
    });
}

function closeSidebar() {
    if (sidebar && sidebarOverlay) {
        sidebar.classList.remove('active');
        sidebarOverlay.style.opacity = '0';
        setTimeout(() => sidebarOverlay.style.display = 'none', 200);
    }
}
if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

function showWelcomeScreen() {
    if (!chatBox) return;
    
    chatBox.innerHTML = `
        <div class="welcome-screen" id="welcomeScreen">
            <div class="welcome-icon">⚡</div>
            <h3>Selamat Datang, ${currentUser || 'Guest'}!</h3>
            <p>Saya siap membantu Anda. Apa yang ingin Anda diskusikan hari ini?</p>
            
            <div class="mini-features">
                <div class="f-item">
                    <i class="fa-solid fa-bolt"></i>
                    <span>Optimalkan produktivitas dengan bantuan ZennvGPT.</span>
                </div>
                <div class="f-item">
                    <i class="fa-solid fa-magnifying-glass"></i>
                    <span>Gunakan fitur 'Web' untuk riset data real-time.</span>
                </div>
                <div class="f-item">
                    <i class="fa-solid fa-pen-nib"></i>
                    <span>Tanyakan coding, analisis, atau sekadar teman diskusi.</span>
                </div>
            </div>
        </div>
    `;
}

function renderHistory() {
    const historyList = document.getElementById('historyList');
    if (!historyList) return;
    historyList.innerHTML = '';
    
    const userChats = chats.filter(chat => chat.username === currentUser);
    
    userChats.forEach(chat => {
        const item = document.createElement('div');
        item.className = `history-item ${chat.id === currentChatId ? 'active' : ''}`;
        
        const titleSpan = document.createElement('span');
        titleSpan.className = 'chat-title-text';
        titleSpan.innerText = chat.title;
        titleSpan.addEventListener('click', () => switchChat(chat.id));
        
        const deleteBtn = document.createElement('i');
        deleteBtn.className = 'fa-solid fa-trash delete-btn';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteChat(chat.id);
        });
        
        item.appendChild(titleSpan);
        item.appendChild(deleteBtn);
        historyList.appendChild(item);
    });
    
    localStorage.setItem('zennv_chats', JSON.stringify(chats));
    localStorage.setItem('zennv_current_chat_id', currentChatId);
}

function switchChat(id) {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    currentChatId = id;
    const activeChat = chats.find(c => c.id === id && c.username === currentUser);
    if (!chatBox) return;
    chatBox.innerHTML = '';
    
    if (!activeChat) {
        showWelcomeScreen();
    } else {
        const displayableMessages = activeChat.messages.filter(m => m.role !== 'system');
        if (displayableMessages.length === 0) {
            showWelcomeScreen();
        } else {
            displayableMessages.forEach(m => {
                const msgDiv = renderMessageElement(m.content, m.role === 'user' ? 'user' : 'msg-ai');
                if (m.role !== 'user' && msgDiv) {
                    addSpeakButton(msgDiv, m.content);
                }
            });
        }
    }
    renderHistory();
}

function deleteChat(id) {
    if (confirm("Hapus permanen obrolan ini bray?")) {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        chats = chats.filter(c => c.id !== id);
        if (currentChatId === id) {
            currentChatId = null;
            if (chatBox) chatBox.innerHTML = '';
            showWelcomeScreen();
        }
        renderHistory();
    }
}

function renderMessageElement(text, sender) {
    if (!chatBox) return null;
    const welcomeScreen = document.getElementById('welcomeScreen');
    if (welcomeScreen) welcomeScreen.remove();

    const div = document.createElement('div');
    div.className = `message ${sender === 'user' ? 'msg-user' : 'msg-ai'}`;
    div.innerText = text;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
    return div;
}

function addStatus(text) {
    if (!chatBox) return null;
    const div = document.createElement('div');
    div.className = `system-status`;
    div.innerText = text;
    chatBox.appendChild(div);
    chatBox.scrollTop = chatBox.scrollHeight;
    return div;
}

// =========================================================================
// ENGINE SUARA AI (BAHASA INDONESIA JELAS, TAPI NADA CEWEK & BACA ZENGPT)
// =========================================================================
function addSpeakButton(targetElement, textToSpeak) {
    if (!targetElement) return;
    const speakBtn = document.createElement('i');
    speakBtn.className = 'fa-solid fa-volume-high speak-btn';
    
    speakBtn.style.cssText = `display: block; margin-bottom: 8px; cursor: pointer; opacity: 0.6; font-size: 0.9rem; text-align: right;`;
    
    speakBtn.addEventListener('click', () => {
        if (!window.speechSynthesis) return;
        if (speakBtn.classList.contains('is-speaking')) {
            window.speechSynthesis.cancel(); return; 
        }
        window.speechSynthesis.cancel();
        document.querySelectorAll('.speak-btn').forEach(btn => { 
            btn.classList.remove('is-speaking'); 
            btn.style.color = ''; 
        });

        speakBtn.classList.add('is-speaking');
        speakBtn.style.color = '#3b82f6';

        // 1. UBAH TEXT ZennvGPT JADI Zengpt BIAR MULUTNYA BENER
        let processedText = textToSpeak.replace(/ZennvGPT/gi, "Zengpt");
        
        const utterance = new SpeechSynthesisUtterance(processedText);
        
        // 2. KEMBALIKAN KE BAHASA INDONESIA BIAR FASIH DAN JELAS
        utterance.lang = 'id-ID';
        
        // 3. SETTING PITCH NAIK DIKIT BIAR SUARANYA HALUS/CEWEK, SPEED NORMAL
        utterance.pitch = 1.2; 
        utterance.rate = 1.0; 

        // 4. CARI SUARA INDONESIA DI HP/BROWSER
        const voices = window.speechSynthesis.getVoices();
        const idVoice = voices.find(v => v.lang.includes('id') || v.lang.includes('ID'));
        if (idVoice) utterance.voice = idVoice;
        
        utterance.onend = () => { speakBtn.classList.remove('is-speaking'); speakBtn.style.color = ''; };
        utterance.onerror = () => { speakBtn.classList.remove('is-speaking'); speakBtn.style.color = ''; };
        
        window.speechSynthesis.speak(utterance);
    });
    
    targetElement.prepend(speakBtn);
}

if (newChatBtn) {
    newChatBtn.addEventListener('click', () => {
        if (window.speechSynthesis) window.speechSynthesis.cancel();
        currentChatId = null;
        if (chatBox) chatBox.innerHTML = '';
        showWelcomeScreen();
        renderHistory();
        if(window.innerWidth <= 768) closeSidebar();
    });
}

async function fetchTavilySearch(query) {
    try {
        const response = await fetch('https://api.tavily.com/search', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ api_key: TAVILY_API_KEY, query: query, search_depth: "basic", max_results: 3 })
        });
        const data = await response.json();
        if (data.results) return data.results.map(r => `Source: ${r.title}\nContent: ${r.content}`).join('\n\n');
        return "";
    } catch (error) { console.error("Tavily Error:", error); return ""; }
}

async function handleSend() {
    if (!userInput || !userInput.value.trim() || !currentUser) return;
    const text = userInput.value.trim();

    try {
        if (sendBtn) sendBtn.disabled = true;
        if (window.innerWidth <= 768) closeSidebar();
        if (window.speechSynthesis) window.speechSynthesis.cancel();

        if (!currentChatId) {
            currentChatId = Date.now().toString();
            const autoTitle = text.substring(0, 20) + (text.length > 20 ? '...' : '');
            chats.unshift({ id: currentChatId, username: currentUser, title: autoTitle, messages: [] });
            if (chatBox) chatBox.innerHTML = ''; 
        }

        const activeChat = chats.find(c => c.id === currentChatId && c.username === currentUser);
        renderMessageElement(text, 'user');
        activeChat.messages.push({ role: "user", content: text });
        renderHistory();

        if (useWebSearch && useWebSearch.checked) {
            const statusMsg = addStatus("Mencari info terbaru di internet...");
            const searchResults = await fetchTavilySearch(text);
            if (statusMsg) statusMsg.remove();
            if (searchResults) activeChat.messages[activeChat.messages.length - 1].content = `Konteks hasil pencarian internet terbaru:\n${searchResults}\n\nPertanyaan user: ${text}`;
        }

        const aiMsgDiv = renderMessageElement("", "msg-ai");
        if (aiMsgDiv) aiMsgDiv.classList.add("typing");

        const opsiWaktu = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
        const tanggalSekarang = new Date().toLocaleDateString('id-ID', opsiWaktu);
        const jamSekarang = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

        const dynamicSystemPrompt = {
            role: "system",
            content: `Anda adalah ZennvGPT, AI premium buatan zennv. User bernama ${currentUser}. INFO WAKTU SEKARANG: ${tanggalSekarang}, Pukul ${jamSekarang} WIB. PERATURAN MUTLAK: Jawab dalam bahasa Indonesia santai gaul asik. DILARANG KERAS pake karakter bintang (*). Gunakan enter per paragraf.`
        };

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${OPENROUTER_API_KEY}`, 'Content-Type': 'application/json', 'HTTP-Referer': 'http://localhost', 'X-Title': 'ZennvGPT' },
            body: JSON.stringify({ model: "google/gemini-2.5-flash", messages: [dynamicSystemPrompt, ...activeChat.messages.filter(m => m.role !== 'system')], max_tokens: 1500 })
        });

        const data = await response.json();
        if (aiMsgDiv) aiMsgDiv.classList.remove("typing");
        
        if (data.choices && data.choices[0] && data.choices[0].message) {
            let aiText = data.choices[0].message.content.replace(/\*/g, '');
            if (aiMsgDiv) { 
                aiMsgDiv.innerText = aiText; 
                addSpeakButton(aiMsgDiv, aiText); 
            }
            activeChat.messages.push({ role: "assistant", content: aiText });
            localStorage.setItem('zennv_chats', JSON.stringify(chats));
        } else if (aiMsgDiv) { aiMsgDiv.innerText = "Gagal memproses jawaban API."; }
    } catch (error) { console.error(error); } 
      finally { if (sendBtn) sendBtn.disabled = false; if (userInput) { userInput.value = ''; userInput.focus(); } }
}

if (sendBtn) sendBtn.addEventListener('click', handleSend);
if (userInput) userInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') handleSend(); });

// Pancing load voices dari awal
window.addEventListener('DOMContentLoaded', () => {
    if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = () => {
            window.speechSynthesis.getVoices();
        };
    }
    checkAuthStatus();
});