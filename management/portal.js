/* Tyler Nicholas Foundation — Phase 1: Authentication and Dashboard */
import { CONFIG } from './config.js';
const $ = id => document.getElementById(id);
let supabase, enrollmentId = null, busy = false, sessionEpoch = 0;
function notify(message = '', type = '') { $('notification').textContent = message; $('notification').className = type; }
function unwrap(result) { if (result.error) throw result.error; return result.data; }
function clearEnrollment() {
  enrollmentId = null;
  $('setup-secret').textContent = '';
  $('mfa-qr').removeAttribute('src'); $('mfa-qr').hidden = true;
  $('setup-details').hidden = true; $('enroll-code').value = ''; $('enroll-button').hidden = false;
}
function hideScreens() {
  for (const id of ['login-form','mfa-setup','mfa-form','auth-signout','portal']) $(id).hidden = true;
  $('auth-screen').hidden = false;
}
function clearPrivateData() {
  clearEnrollment(); $('statistics').replaceChildren(); $('activity-body').replaceChildren(); $('activity-panel').hidden = true;
  for (const id of ['account-name','account-email','sidebar-name']) $(id).textContent = '';
  for (const id of ['password','mfa-code','new-password','confirm-password']) $(id).value = '';
  $('welcome-title').textContent = 'Welcome back.'; $('factor-select').replaceChildren();
}
function showLogin() { hideScreens(); clearPrivateData(); $('login-form').hidden = false; }
function showMfaSetup() { hideScreens(); $('mfa-setup').hidden = false; $('auth-signout').hidden = false; }
function showMfaChallenge(factors) {
  hideScreens(); const select = $('factor-select'); select.replaceChildren();
  factors.forEach((factor, i) => { const option = document.createElement('option'); option.value = factor.id; option.textContent = factor.friendly_name || `Authenticator ${i+1}`; select.append(option); });
  $('mfa-form').hidden = false; $('auth-signout').hidden = false;
}
async function run(task) {
  if (busy) return; busy = true;
  const buttons = [...document.querySelectorAll('button')]; buttons.forEach(b => b.disabled = true); notify();
  try { await task(); } catch (error) { notify(error?.message || 'The request could not be completed.', 'error'); }
  finally { buttons.forEach(b => b.disabled = false); busy = false; }
}
async function initializeClient() {
  if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(CONFIG.SUPABASE_URL) || !CONFIG.SUPABASE_KEY || CONFIG.SUPABASE_KEY.includes('YOUR_') || CONFIG.SUPABASE_KEY.startsWith('sb_secret_')) throw new Error('Configure the TNF Supabase project URL and publishable API key in config.js.');
  if (CONFIG.SUPABASE_KEY.split('.').length === 3) {
    const segment = CONFIG.SUPABASE_KEY.split('.')[1].replace(/-/g,'+').replace(/_/g,'/');
    const claims = JSON.parse(atob(segment.padEnd(Math.ceil(segment.length/4)*4,'=')));
    if (claims.role !== 'anon') throw new Error('Only a public anon key is permitted.');
  } else if (!CONFIG.SUPABASE_KEY.startsWith('sb_publishable_')) throw new Error('Invalid publishable API key.');
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.112.2/+esm');
  supabase = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_KEY, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storage:window.sessionStorage,storageKey:'tnf-management-auth'}});
}
async function hasPermission(code) { return unwrap(await supabase.rpc('tnf_has_permission',{p_code:code})) === true; }
async function getStaffProfile() { return unwrap(await supabase.rpc('tnf_my_profile'))?.[0] || null; }
async function checkAccess() {
  const user = unwrap(await supabase.auth.getUser()).user;
  if (!user) throw new Error('Authentication required.');
  const profile = await getStaffProfile();
  if (!profile?.active || profile.user_id !== user.id) throw new Error('Your Foundation account is not authorised.');
  const assurance = unwrap(await supabase.auth.mfa.getAuthenticatorAssuranceLevel());
  return {user,profile,assurance};
}
async function routeSession() {
  const epoch = sessionEpoch; hideScreens(); clearPrivateData();
  const {session} = unwrap(await supabase.auth.getSession());
  if (epoch !== sessionEpoch) return;
  if (!session) { showLogin(); return; }
  $('auth-signout').hidden = false;
  const {user,profile,assurance} = await checkAccess();
  if (epoch !== sessionEpoch) return;
  if (assurance.currentLevel === 'aal2') {
    await loadDashboard(user,profile,epoch); if (epoch !== sessionEpoch) return;
    $('auth-screen').hidden = true; $('portal').hidden = false; showPage('overview'); return;
  }
  const factors = unwrap(await supabase.auth.mfa.listFactors()); if (epoch !== sessionEpoch) return;
  const verified = factors.totp.filter(factor => factor.status === 'verified');
  if (verified.length) showMfaChallenge(verified); else showMfaSetup();
}
$('login-form').addEventListener('submit', event => { event.preventDefault(); run(async () => {
  const email = $('email').value.trim(), password = $('password').value; $('password').value = '';
  const result = await supabase.auth.signInWithPassword({email,password});
  if (result.error) throw new Error('Sign-in failed. Check your credentials or contact the administrator.');
  await routeSession();
}); });
$('enroll-button').addEventListener('click', () => run(async () => {
  const epoch = sessionEpoch, access = await checkAccess();
  if (access.assurance.currentLevel === 'aal2') { await routeSession(); return; }
  const factors = unwrap(await supabase.auth.mfa.listFactors());
  if (factors.totp.some(f => f.status === 'verified')) { await routeSession(); return; }
  for (const factor of factors.all || []) if (factor.factor_type === 'totp' && factor.status === 'unverified') unwrap(await supabase.auth.mfa.unenroll({factorId:factor.id}));
  const data = unwrap(await supabase.auth.mfa.enroll({factorType:'totp',friendlyName:'TNF Authenticator'}));
  if (epoch !== sessionEpoch) return;
  enrollmentId = data.id; $('setup-secret').textContent = data.totp.secret;
  const qr = data.totp.qr_code;
  if (typeof qr === 'string' && qr.startsWith('data:image/svg+xml')) { $('mfa-qr').src = qr; $('mfa-qr').hidden = false; }
  $('setup-details').hidden = false; $('enroll-button').hidden = true;
  notify('Add the authenticator, then enter its current code.');
}));
$('enroll-form').addEventListener('submit', event => { event.preventDefault(); run(async () => {
  if (!enrollmentId) throw new Error('Start authenticator setup again.');
  const code = $('enroll-code').value.trim(); $('enroll-code').value = '';
  if (!/^\d{6}$/.test(code)) throw new Error('Enter a six-digit verification code.');
  unwrap(await supabase.auth.mfa.challengeAndVerify({factorId:enrollmentId,code})); clearEnrollment(); await routeSession();
}); });
$('mfa-form').addEventListener('submit', event => { event.preventDefault(); run(async () => {
  const factorId = $('factor-select').value, code = $('mfa-code').value.trim(); $('mfa-code').value = '';
  if (!factorId || !/^\d{6}$/.test(code)) throw new Error('Enter a valid verification code.');
  unwrap(await supabase.auth.mfa.challengeAndVerify({factorId,code})); await routeSession();
}); });
function addStatistic(label,value) {
  const card = document.createElement('div'), caption = document.createElement('span'), number = document.createElement('strong');
  card.className = 'stat-card'; caption.className = 'stat-label'; caption.textContent = label; number.className = 'stat-value'; number.textContent = String(value); card.append(caption,number); $('statistics').append(card);
}
async function countRows(table,column='id',filter=null) {
  let query = supabase.from(table).select(column,{count:'exact',head:true}); if (filter) query = query.eq(filter.column,filter.value);
  const result = await query; return result.error ? 'Unavailable' : result.count ?? 'Unavailable';
}
async function loadDashboard(user,profile,epoch=sessionEpoch) {
  const codes = ['content.read','content.edit','content.review','content.publish','applications.read','communications.read','audit.read'];
  const values = await Promise.all(codes.map(hasPermission)); const permissions = Object.fromEntries(codes.map((code,i)=>[code,values[i]]));
  const jobs = [];
  if (codes.slice(0,4).some(c=>permissions[c])) {
    jobs.push(countRows('tnf_published_content','item_id').then(v=>['Published language versions',v]));
    jobs.push(countRows('tnf_content_revisions','id',{column:'status',value:'draft'}).then(v=>['Draft revisions',v]));
  }
  if (permissions['applications.read']) jobs.push(countRows('tnf_applications').then(v=>['Applications',v]));
  if (permissions['communications.read']) jobs.push(countRows('tnf_enquiries').then(v=>['Accessible enquiries',v]));
  const results = await Promise.all(jobs); if (epoch !== sessionEpoch) return;
  $('statistics').replaceChildren(); for (const [label,value] of results) addStatistic(label,value);
  $('welcome-title').textContent = `Welcome back, ${profile.display_name}.`; $('account-name').textContent = profile.display_name; $('sidebar-name').textContent = profile.display_name; $('account-email').textContent = user.email || 'Not available';
  $('activity-panel').hidden = !permissions['audit.read']; $('activity-body').replaceChildren();
  if (permissions['audit.read']) await loadActivity(epoch);
}
function activityMessage(message) { const row = document.createElement('tr'), cell = document.createElement('td'); cell.colSpan=3; cell.textContent=message; row.append(cell); $('activity-body').append(row); }
async function loadActivity(epoch) {
  const result = await supabase.rpc('tnf_read_audit',{p_limit:12}); if (epoch !== sessionEpoch) return;
  const tbody = $('activity-body'); tbody.replaceChildren();
  if (result.error) { activityMessage('Activity temporarily unavailable.'); return; }
  if (!result.data?.length) { activityMessage('No recent activity.'); return; }
  for (const log of result.data) { const row = document.createElement('tr'); for (const value of [log.operation || '—',log.table_name || '—',formatDate(log.happened_at)]) { const cell = document.createElement('td'); cell.textContent=value; row.append(cell); } tbody.append(row); }
}
function showPage(page) {
  const overview = page === 'overview'; $('overview-page').hidden=!overview; $('security-page').hidden=overview; $('nav-overview').classList.toggle('active',overview); $('nav-security').classList.toggle('active',!overview);
  $('nav-overview').setAttribute('aria-current',overview?'page':'false'); $('nav-security').setAttribute('aria-current',overview?'false':'page');
}
$('nav-overview').addEventListener('click',()=>showPage('overview')); $('nav-security').addEventListener('click',()=>showPage('security'));
$('refresh-button').addEventListener('click',()=>run(async()=>{ await routeSession(); if (!$('portal').hidden) notify('Dashboard refreshed.','success'); }));
$('change-password-form').addEventListener('submit',event=>{event.preventDefault();run(async()=>{
  let access; try { access=await checkAccess(); } catch (error) { hideScreens();clearPrivateData();$('auth-signout').hidden=false;throw error; }
  if(access.assurance.currentLevel!=='aal2'){await routeSession();return;}
  const password=$('new-password').value, confirmation=$('confirm-password').value;
  if(password.length<12)throw new Error('Use at least 12 characters.'); if(password!==confirmation)throw new Error('The passwords do not match.');
  $('new-password').value='';$('confirm-password').value='';unwrap(await supabase.auth.updateUser({password}));notify('Your password has been updated.','success');
});});
async function logout(){sessionEpoch++;hideScreens();clearPrivateData();$('auth-signout').hidden=false;unwrap(await supabase.auth.signOut({scope:'local'}));showLogin();notify('You have signed out.','success');}
$('logout-button').addEventListener('click',()=>run(logout));$('auth-signout').addEventListener('click',()=>run(logout));
const dateFormat = new Intl.DateTimeFormat('en-GB',{timeZone:CONFIG.TIMEZONE,dateStyle:'medium',timeStyle:'short'});
function formatDate(value){if(!value)return '—';const date=new Date(value);return Number.isNaN(date.getTime())?'—':dateFormat.format(date);}
function updateClock(){$('seychelles-clock').textContent=formatDate(new Date())+' · Seychelles';}
async function init(){
  await initializeClient();$('copyright-year').textContent=new Intl.DateTimeFormat('en',{year:'numeric',timeZone:CONFIG.TIMEZONE}).format(new Date());updateClock();setInterval(updateClock,1000);
  supabase.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'||(event==='TOKEN_REFRESHED'&&!session)){sessionEpoch++;showLogin();}});
  await routeSession();notify();
}
init().catch(error=>{hideScreens();clearPrivateData();notify(error?.message||'Unable to initialize the Management Portal.','error');if(supabase)$('auth-signout').hidden=false;});
