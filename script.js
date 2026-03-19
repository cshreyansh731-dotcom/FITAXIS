// =============================================
//  FitPro — Trainer Platform
//  app.js  |  Auth + UI Logic (JavaScript)
//
//  Auth uses localStorage to store user accounts
//  and sessionStorage for the active session.
//  No external libraries — vanilla JS only.
// =============================================

// ─── HOVER RING ON INTERACTIVE ELEMENTS ───
document.querySelectorAll('button,a,.trainer-card').forEach(el => {
  el.addEventListener('mouseenter', () => el.style.transition = 'all .2s');
  el.addEventListener('mouseleave', () => {});
});

// ─── AUTH BACKEND (localStorage) ───
const DB_KEY = 'fitpro_users';
const SESSION_KEY = 'fitpro_session';

function getUsers() {
  try { return JSON.parse(localStorage.getItem(DB_KEY)) || {}; } catch(e){ return {}; }
}
function saveUsers(users) {
  localStorage.setItem(DB_KEY, JSON.stringify(users));
}
function getSession() {
  try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); } catch(e){ return null; }
}
function saveSession(user) {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
}
function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

// Simple hash (not secure, just for demo — never use in real apps)
function hashPass(str) {
  let h = 0;
  for(let i=0;i<str.length;i++){ h = ((h<<5)-h)+str.charCodeAt(i); h|=0; }
  return h.toString(36);
}

// ─── SIGN UP LOGIC ───
function handleSignup() {
  const first = document.getElementById('signupFirst').value.trim();
  const last  = document.getElementById('signupLast').value.trim();
  const email = document.getElementById('signupEmail').value.trim().toLowerCase();
  const role  = document.getElementById('signupRole').value;
  const pass  = document.getElementById('spass').value;
  const pass2 = document.getElementById('spass2').value;
  const terms = document.getElementById('termsCheck').checked;

  // Validation
  if(!first || !last) return showErr('signupError','Please enter your full name.');
  if(!email || !email.includes('@')) return showErr('signupError','Please enter a valid email address.');
  if(!role) return showErr('signupError','Please select your role (Client or Trainer).');
  if(pass.length < 8) return showErr('signupError','Password must be at least 8 characters.');
  if(pass !== pass2) return showErr('signupError','Passwords do not match. Please try again.');
  if(!terms) return showErr('signupError','Please accept the Terms & Privacy Policy to continue.');

  const users = getUsers();
  if(users[email]) return showErr('signupError','An account with this email already exists. Sign in instead.');

  // Save user
  users[email] = { first, last, email, role, password: hashPass(pass), createdAt: Date.now() };
  saveUsers(users);

  // Auto-login
  const user = { first, last, email, role };
  saveSession(user);
  updateNavForUser(user);

  // Show success
  document.getElementById('authSuccessTitle').textContent = `Welcome, ${first}! 🎉`;
  document.getElementById('authSuccessMsg').textContent =
    role === 'trainer'
      ? 'Your trainer profile is live. Start getting matched with clients!'
      : 'Your account is ready. Let\'s find your perfect trainer!';
  showAuthSuccess();
}

// ─── SIGN IN LOGIC ───
function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const pass  = document.getElementById('lpass').value;

  if(!email) return showErr('loginError','Please enter your email address.');
  if(!pass)  return showErr('loginError','Please enter your password.');

  const btn = document.getElementById('loginBtn');
  btn.textContent = 'SIGNING IN...';
  btn.disabled = true;

  // Simulate network delay
  setTimeout(() => {
    btn.textContent = 'SIGN IN →';
    btn.disabled = false;

    const users = getUsers();
    const user = users[email];

    if(!user) return showErr('loginError','No account found with this email. Sign up to get started.');
    if(user.password !== hashPass(pass)) return showErr('loginError','Incorrect password. Please try again.');

    // Login success
    const sessionUser = { first: user.first, last: user.last, email: user.email, role: user.role };
    saveSession(sessionUser);
    updateNavForUser(sessionUser);

    document.getElementById('authSuccessTitle').textContent = `Welcome back, ${user.first}! 👋`;
    document.getElementById('authSuccessMsg').textContent =
      user.role === 'trainer'
        ? 'You\'re signed in to your trainer dashboard.'
        : 'You\'re signed in. Your trainer matches are ready.';
    showAuthSuccess();
  }, 800);
}

// ─── GOOGLE AUTH (simulated) ───
function googleAuth(type) {
  const name = type === 'signup' ? 'New User' : 'Demo User';
  const email = 'demo.google@fitpro.in';
  const users = getUsers();
  if(!users[email]) {
    users[email] = { first:'Demo', last:'User', email, role:'client', password:'google', createdAt:Date.now() };
    saveUsers(users);
  }
  const u = { first:'Demo', last:'User', email, role:'client' };
  saveSession(u);
  updateNavForUser(u);
  document.getElementById('authSuccessTitle').textContent = 'Signed in with Google! 🎉';
  document.getElementById('authSuccessMsg').textContent = 'Welcome to FitPro. Your matches are loading.';
  showAuthSuccess();
}

// ─── FORGOT PASSWORD ───
function forgotPassword(e) {
  e.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  if(!email) return showErr('loginError','Enter your email above, then click "Forgot password?"');
  const users = getUsers();
  if(!users[email]) return showErr('loginError','No account found with this email.');
  // In a real app you'd send a reset email. Here we just confirm.
  showErr('loginError', `✅ Reset link sent to ${email}. (Demo: check your console for temp password)`);
  document.getElementById('loginError').style.background = 'rgba(77,255,180,.1)';
  document.getElementById('loginError').style.borderColor = 'rgba(77,255,180,.3)';
  document.getElementById('loginError').style.color = 'var(--accent3)';
  console.log(`[FitPro Demo] Password reset for ${email}. Temp password: fitpro123`);
  users[email].password = hashPass('fitpro123');
  saveUsers(users);
}

// ─── SIGN OUT ───
function handleSignout() {
  clearSession();
  document.getElementById('userPill').classList.remove('show');
  document.getElementById('signoutBtn').classList.remove('show');
  document.getElementById('navSignin').style.display = '';
  document.getElementById('navSignup').style.display = '';
  // Clear fields
  document.getElementById('loginEmail').value='';
  document.getElementById('lpass').value='';
}

// ─── NAV UPDATE ───
function updateNavForUser(user) {
  const initials = (user.first[0]+(user.last||'')[0]||'').toUpperCase();
  document.getElementById('userAvatar').textContent = initials;
  document.getElementById('userName').textContent = user.first;
  document.getElementById('userPill').classList.add('show');
  document.getElementById('signoutBtn').classList.add('show');
  document.getElementById('navSignin').style.display = 'none';
  document.getElementById('navSignup').style.display = 'none';
}

function openUserMenu() {
  const s = getSession();
  if(s) alert(`👤 ${s.first} ${s.last}\n📧 ${s.email}\n🏷 Role: ${s.role}`);
}

// ─── HELPERS ───
function showErr(id, msg) {
  const el = document.getElementById(id);
  el.textContent = msg;
  el.style.background = '';
  el.style.borderColor = '';
  el.style.color = '';
  el.classList.add('show');
  el.style.display = 'block';
}
function clearErr(id) {
  const el = document.getElementById(id);
  el.classList.remove('show');
  el.style.display = 'none';
}

function showAuthSuccess() {
  document.getElementById('authTabs').style.display = 'none';
  document.getElementById('loginForm').style.display = 'none';
  document.getElementById('signupForm').style.display = 'none';
  document.getElementById('authSuccess').classList.add('active');
}

// ─── MODAL CONTROLS ───
function openAuth(tab){
  // Reset success state
  document.getElementById('authTabs').style.display = '';
  document.getElementById('authSuccess').classList.remove('active');
  clearErr('loginError'); clearErr('signupError');
  document.getElementById('authOverlay').classList.add('open');
  document.body.style.overflow='hidden';
  switchTab(tab||'login');
}
function switchTab(tab){
  document.getElementById('loginForm').classList.toggle('active',tab==='login');
  document.getElementById('signupForm').classList.toggle('active',tab==='signup');
  document.getElementById('loginTab').classList.toggle('active',tab==='login');
  document.getElementById('signupTab').classList.toggle('active',tab==='signup');
}

function openApply(trainerName, isTrainer){
  document.getElementById('applyOverlay').classList.add('open');
  document.getElementById('applyFormWrap').style.display='block';
  document.getElementById('successWrap').style.display='none';
  document.body.style.overflow='hidden';
  if(trainerName){
    document.getElementById('applyTitle').textContent='Apply to Train with '+trainerName;
    document.getElementById('applySub').textContent='Submit your application and '+trainerName+' will reach out within 24 hours.';
  } else if(isTrainer){
    document.getElementById('applyTitle').textContent='Join as a Trainer';
    document.getElementById('applySub').textContent='Submit your credentials and start getting matched with clients.';
  } else {
    document.getElementById('applyTitle').textContent='Find My Trainer';
    document.getElementById('applySub').textContent='Tell us your goals and we\'ll match you with the perfect trainer.';
  }
}
function submitApply(){
  document.getElementById('applyFormWrap').style.display='none';
  document.getElementById('successWrap').style.display='flex';
}
function closeModal(id){
  document.getElementById(id).classList.remove('open');
  document.body.style.overflow='';
}
document.querySelectorAll('.modal-overlay').forEach(el=>{
  el.addEventListener('click',e=>{ if(e.target===el) closeModal(el.id); });
});

function togglePw(id,btn){
  const inp=document.getElementById(id);
  inp.type=inp.type==='password'?'text':'password';
  btn.textContent=inp.type==='password'?'👁':'🙈';
}

// ─── RESTORE SESSION ON LOAD ───
window.addEventListener('DOMContentLoaded', () => {
  const session = getSession();
  if(session) updateNavForUser(session);
});

// ─── SCROLL REVEAL ───
const observer=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting)e.target.style.animation='fadeUp .6s ease both';});
},{threshold:.1});
document.querySelectorAll('.hiw-row,.trainer-card,.testi-card,.stat-block,.pain-item').forEach(el=>{
  el.style.opacity='0';
  observer.observe(el);
  el.addEventListener('animationstart',()=>el.style.opacity='');
});
