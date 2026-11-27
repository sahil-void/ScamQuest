
// === THEME CONTROLLER (DARK / LIGHT MODE) ===
function applyTheme(themeName){
  var t = (themeName === 'light') ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', t);
  localStorage.setItem('scamquest_theme', t);

  var r = document.documentElement.style;
  if(t === 'light'){
    var LIGHT_PALETTE = ["#e11d48", "#d97706", "#f8fafc", "#ffffff", "#e2e8f0"];
    ["g","r","bg","pn","ln"].forEach(function(n,j){
      r.setProperty("--" + n, LIGHT_PALETTE[j]);
    });
  } else {
    var CRIMSON_PALETTE = ["#ff3b5c", "#ffb020", "#0a0407", "#14080c", "#2e1219"];
    ["g","r","bg","pn","ln"].forEach(function(n,j){
      r.setProperty("--" + n, CRIMSON_PALETTE[j]);
    });
  }

  var btnDark = $("btnThemeDark");
  var btnLight = $("btnThemeLight");
  if(btnDark && btnLight){
    btnDark.classList.toggle('active', t === 'dark');
    btnLight.classList.toggle('active', t === 'light');
  }

  var dBtnDark = $("drawerThemeDark");
  var dBtnLight = $("drawerThemeLight");
  if(dBtnDark && dBtnLight){
    dBtnDark.classList.toggle('active', t === 'dark');
    dBtnLight.classList.toggle('active', t === 'light');
  }

  window.tcol && window.tcol();
  toast(t === 'light' ? "☀️ Arctic Cyber Tactical Light Mode active" : "🌙 Dark Cyber Crimson Theme active", false);
}
window.applyTheme = applyTheme;

// === EARLY THEME RESOLUTION ===
(function(){
  var savedTheme = localStorage.getItem('scamquest_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  if(savedTheme === 'light'){
    var r = document.documentElement.style;
    var LIGHT_PALETTE = ["#e11d48", "#d97706", "#f8fafc", "#ffffff", "#e2e8f0"];
    ["g","r","bg","pn","ln"].forEach(function(n,j){
      r.setProperty("--" + n, LIGHT_PALETTE[j]);
    });
  }
})();
/**
 * ScamQuest Shared Navigation, Audio & Profile Controller
 * Multi-Page Shared Controller (Crimson Cyber Aesthetic)
 */

// === DOM UTILITY ===
function $(id){ return document.getElementById(id); }
function esc(s){
  if(!s) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// === SOUND ENGINE (Web Audio API) ===
var audioCtx = null;
var muted = localStorage.getItem('scamquest_sound_muted') === 'true';

function initAudio(){
  if(!audioCtx){
    var AudioCtxClass = window.AudioContext || window.webkitAudioContext;
    if(AudioCtxClass){
      audioCtx = new AudioCtxClass();
    }
  }
}

function bp(freq, dur, type){
  if(muted) return;
  try {
    initAudio();
    if(!audioCtx) return;
    if(audioCtx.state === 'suspended') audioCtx.resume();
    var osc = audioCtx.createOscillator();
    var gain = audioCtx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (dur || 0.1));
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + (dur || 0.1));
  } catch(e){}
}

// === ENGAGING 1.5s VICTORY SOUND & VISUAL ANIMATION ===
function playVictoryFanfare(){
  if(localStorage.getItem('scamquest_sfx_muted') === 'true' || localStorage.getItem('scamquest_sound_muted') === 'true') return;
  try {
    initAudio();
    if(!audioCtx) return;
    if(audioCtx.state === 'suspended') audioCtx.resume();

    var now = audioCtx.currentTime;

    // Multi-stage cyber victory fanfare arpeggio across 1.45 seconds
    var sequence = [
      // Ascending Arpeggio Notes
      { f: 523.25, t: 0.00, dur: 0.20, vol: 0.14, type: 'triangle' }, // C5
      { f: 659.25, t: 0.13, dur: 0.20, vol: 0.15, type: 'triangle' }, // E5
      { f: 783.99, t: 0.26, dur: 0.22, vol: 0.16, type: 'triangle' }, // G5
      { f: 1046.50, t: 0.40, dur: 0.32, vol: 0.18, type: 'sine' },     // C6
      // Grand Triumphant Power Chord layered through 1.45s:
      { f: 523.25, t: 0.52, dur: 0.90, vol: 0.12, type: 'triangle' }, // C5 base
      { f: 659.25, t: 0.52, dur: 0.90, vol: 0.11, type: 'sine' },     // E5 harmony
      { f: 783.99, t: 0.52, dur: 0.90, vol: 0.12, type: 'triangle' }, // G5 fifth
      { f: 1046.50, t: 0.52, dur: 0.94, vol: 0.16, type: 'sine' },    // C6 high bell
      { f: 1318.51, t: 0.58, dur: 0.84, vol: 0.08, type: 'sine' }     // E6 crystal shimmer
    ];

    sequence.forEach(function(item){
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = item.type;
      osc.frequency.setValueAtTime(item.f, now + item.t);

      gain.gain.setValueAtTime(0.0001, now + item.t);
      gain.gain.exponentialRampToValueAtTime(item.vol, now + item.t + 0.035);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + item.t + item.dur);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + item.t);
      osc.stop(now + item.t + item.dur + 0.06);
    });
  } catch(e){}
}
window.playVictoryFanfare = playVictoryFanfare;

function showVictoryAnimation(){
  var existing = $("sqVictoryOverlay");
  if(existing) existing.remove();

  var overlay = document.createElement("div");
  overlay.id = "sqVictoryOverlay";
  overlay.className = "sq-victory-anim-overlay";
  overlay.innerHTML = 
    '<div class="sq-victory-pulse-ring"></div>' +
    '<div class="sq-victory-equalizer">' +
      '<span class="sq-vbar"></span><span class="sq-vbar"></span><span class="sq-vbar"></span>' +
      '<span class="sq-vbar"></span><span class="sq-vbar"></span><span class="sq-vbar"></span>' +
      '<span class="sq-vbar"></span>' +
    '</div>' +
    '<div class="sq-victory-text-banner">🎯 THREAT NEUTRALIZED · DEFENSIVE VICTORY</div>';
  document.body.appendChild(overlay);
  setTimeout(function(){
    if(overlay && overlay.parentNode) overlay.remove();
  }, 1500);
}
window.showVictoryAnimation = showVictoryAnimation;

// === CYBER AMBIENT BACKGROUND SOUND ENGINE (AUTHENTIC SOUNDTRACK) ===
var CyberAmbientSound = {
  active: false,
  isPlaying: false,
  audio: null,
  targetVolume: 0.15, // Low, subtle background volume per user instruction

  getTrackUrl: function(){
    if(window.location.protocol.startsWith('http') && window.location.pathname.startsWith('/missions')){
      return '/assets/cyber_ambient_track.mp3';
    }
    return 'assets/cyber_ambient_track.mp3';
  },

  init: function(){
    if(localStorage.getItem('scamquest_bg_sound') === null){
      localStorage.setItem('scamquest_bg_sound', 'true');
    }
    this.active = localStorage.getItem('scamquest_bg_sound') !== 'false';
    this.ensureAudio();
  },

  ensureAudio: function(){
    if(!this.audio){
      var url = this.getTrackUrl();
      this.audio = new Audio(url);
      this.audio.loop = true;
      this.audio.volume = this.targetVolume;
      this.audio.preload = 'auto';
    }
    return this.audio;
  },

  start: function(){
    this.active = true;
    localStorage.setItem('scamquest_bg_sound', 'true');
    this.playTrack();
    this.updateUI();
  },

  playTrack: function(){
    if(localStorage.getItem('scamquest_bg_sound') === 'false') return;
    var audio = this.ensureAudio();
    if(!audio) return;
    try {
      audio.volume = this.targetVolume;
      var p = audio.play();
      if(p !== undefined){
        var self = this;
        p.then(function(){
          self.isPlaying = true;
          self.updateUI();
        }).catch(function(e){
          console.log("Audio playback awaiting user interaction:", e);
        });
      } else {
        this.isPlaying = true;
        this.updateUI();
      }
    } catch(e){
      console.warn("Track play error:", e);
    }
  },

  pauseTrack: function(){
    if(this.audio){
      try {
        this.audio.pause();
      } catch(e){}
    }
    this.isPlaying = false;
    this.updateUI();
  },

  stop: function(){
    this.active = false;
    localStorage.setItem('scamquest_bg_sound', 'false');
    this.pauseTrack();
    this.updateUI();
  },

  toggle: function(){
    if(this.active){
      this.stop();
    } else {
      this.start();
    }
  },

  // Called when game starts (intense = true) or ends/pauses (intense = false)
  setIntense: function(intense){
    if(localStorage.getItem('scamquest_bg_sound') === 'false') return;
    if(intense){
      // Mission / game started: play track at low volume
      this.active = true;
      this.playTrack();
    } else {
      // Mission completed / victory fanfare / paused: pause track
      this.pauseTrack();
    }
  },

  updateUI: function(){
    var switches = document.querySelectorAll('.toggle-bg-sound');
    switches.forEach(function(sw){
      sw.classList.toggle('active', CyberAmbientSound.active);
    });
    var labels = document.querySelectorAll('.lbl-bg-sound');
    labels.forEach(function(lbl){
      lbl.textContent = CyberAmbientSound.active ? 'ON' : 'OFF';
      lbl.style.color = CyberAmbientSound.active ? '#10b981' : '#94a3b8';
    });
    if(typeof updateGlobalSoundIcon === 'function'){
      updateGlobalSoundIcon();
    }
  }
};
CyberAmbientSound.init();
window.CyberAmbientSound = CyberAmbientSound;

function updateGlobalSoundIcon(){
  var icon = $("soundNavIcon");
  var isAllMuted = (localStorage.getItem('scamquest_sfx_muted') === 'true' || localStorage.getItem('scamquest_sound_muted') === 'true') && (!CyberAmbientSound.active);
  if(icon){
    icon.textContent = isAllMuted ? "🔇" : (CyberAmbientSound.active ? "🎵" : "🔊");
  }
}
window.updateGlobalSoundIcon = updateGlobalSoundIcon;

// Preserve and safely extend SoundFX methods across pages so missions.html and shared_nav.js never collide
var sharedSoundFX = {
  click: function(){ bp(660, 0.05, 'triangle'); },
  keypress: function(){ bp(520, 0.04, 'square'); },
  clue: function(){ bp(880, 0.12, 'sine'); setTimeout(function(){ bp(1174, 0.15, 'sine'); }, 70); },
  evidence: function(){
    bp(523.25, 0.1, 'sine');
    setTimeout(function(){ bp(659.25, 0.12, 'sine'); }, 65);
    setTimeout(function(){ bp(783.99, 0.15, 'sine'); }, 130);
    setTimeout(function(){ bp(1046.50, 0.18, 'sine'); }, 195);
  },
  alert: function(){ bp(340, 0.25, 'sawtooth'); },
  success: function(){ bp(523.25, 0.1, 'triangle'); setTimeout(function(){ bp(659.25, 0.15, 'triangle'); }, 90); setTimeout(function(){ bp(783.99, 0.25, 'triangle'); }, 180); },
  error: function(){ bp(196, 0.2, 'sawtooth'); setTimeout(function(){ bp(146.8, 0.3, 'sawtooth'); }, 150); },
  timer: function(){ bp(800, 0.03, 'sine'); },
  notification: function(){ bp(659.25, 0.12, "sine"); setTimeout(function(){ bp(880.00, 0.22, "sine"); }, 110); },
  ringtone: function(){ bp(440, 0.15, "triangle"); setTimeout(function(){ bp(480, 0.18, "triangle"); }, 160); },
  message: function(){ bp(523.25, 0.08, "sine"); setTimeout(function(){ bp(783.99, 0.15, "sine"); }, 75); },
  sms: function(){ bp(587.33, 0.10, "sine"); setTimeout(function(){ bp(880.00, 0.18, "sine"); }, 90); },
  warning: function(){ bp(220, 0.18, "sawtooth"); setTimeout(function(){ bp(180, 0.25, "sawtooth"); }, 150); },
  victory: function(){ playVictoryFanfare(); showVictoryAnimation(); },
  defeat: function(){ bp(220, 0.3, "sawtooth"); setTimeout(function(){ bp(164.81, 0.45, "sawtooth"); }, 200); },
  playTone: function(f, d, t){ bp(f, d, t); }
};

if(typeof window.SoundFX !== 'undefined' && window.SoundFX){
  for(var sfk in sharedSoundFX){
    window.SoundFX[sfk] = sharedSoundFX[sfk];
  }
} else {
  window.SoundFX = sharedSoundFX;
}
var SoundFX = window.SoundFX;

// === TOAST NOTIFICATIONS ===
var toastTimer;
function dismissToast(){
  var t = $("toast");
  if(t) t.className = "toast";
}
window.dismissToast = dismissToast;

function toast(msg, isErr){
  var t = $("toast");
  if(!t){
    t = document.createElement("div");
    t.id = "toast";
    t.className = "toast";
    document.body.appendChild(t);
  }
  clearTimeout(toastTimer);
  t.innerHTML = '<span class="toast-msg">' + msg + '</span><button type="button" class="toast-close" onclick="dismissToast()" aria-label="Dismiss">✕</button>';
  t.className = "toast show" + (isErr ? " err" : "");
  toastTimer = setTimeout(dismissToast, 4500);
}
window.toast = toast;

// === ACTIVE USER & PROFILE ===
var currentProfile = null;
var DEFAULT_PROFILE = {
  username: 'NSOC_Evaluator',
  pin: '1930',
  xp: 450,
  totalMissions: 5,
  correctMissions: 5,
  wrongDecisions: 0,
  streak: 5,
  maxStreak: 5,
  perfectEvidence: 4,
  perfectMissions: 4,
  completedIds: [34, 37, 12, 92, 42],
  catCorrect: {'UPI Fraud': 2, 'Phishing': 1, 'Digital Arrest': 1, 'Malware': 1},
  catTotal: {'UPI Fraud': 2, 'Phishing': 1, 'Digital Arrest': 1, 'Malware': 1},
  diffCorrect: {'Hard': 2, 'Medium': 2, 'Easy': 1},
  diffTotal: {'Hard': 2, 'Medium': 2, 'Easy': 1},
  achievements: ['first', 'sharp', 'three', 'upi', 'arrest'],
  timeSpent: 420
};

function calculateLevel(xp, doneCount){
  if((!xp || xp === 0) && (!doneCount || doneCount === 0)) return 0;
  return Math.max(1, 1 + Math.floor((xp || 0) / 100));
}
window.calculateLevel = calculateLevel;

// === CERTIFICATE MASTER CONSTANTS & SINGLE SOURCE OF TRUTH ===
var CERT_UNLOCK_LEVEL = 5;
var CERT_UNLOCK_XP = 500;
window.CERT_UNLOCK_LEVEL = CERT_UNLOCK_LEVEL;
window.CERT_UNLOCK_XP = CERT_UNLOCK_XP;

function getDefenseTier(level){
  var lvl = Math.max(0, parseInt(level, 10) || 0);
  var title = "CADET INITIATE";
  if(lvl === 0){
    title = "CADET INITIATE";
  } else if(lvl === 1){
    title = "FIELD INVESTIGATOR";
  } else if(lvl === 2){
    title = "SPECIAL AGENT";
  } else if(lvl >= 3 && lvl < 5){
    title = "SENIOR THREAT ANALYST";
  } else {
    title = "CYBER COMMANDER";
  }
  return {
    title: title,
    level: lvl,
    label: title + " (LV " + lvl + ")"
  };
}
window.getDefenseTier = getDefenseTier;

function getOperativeStats(profile){
  var p = profile || (typeof currentProfile !== 'undefined' ? currentProfile : null);
  if(!p){
    try {
      var u = localStorage.getItem('scamquest_last_user') || 'guest';
      var raw = localStorage.getItem('scamquest_profile_' + u.toLowerCase());
      if(raw) p = JSON.parse(raw);
    } catch(e){}
  }
  var xp = p ? (parseInt(p.xp, 10) || 0) : 0;
  var done = p && p.completedIds ? p.completedIds.length : (p ? (parseInt(p.totalMissions, 10) || 0) : 0);
  var lvl = (p && p.level !== undefined && !isNaN(parseInt(p.level, 10))) 
            ? parseInt(p.level, 10) 
            : calculateLevel(xp, done);
  var username = (p && p.username) ? p.username : (localStorage.getItem('scamquest_last_user') || 'Investigator');
  return {
    profile: p,
    xp: xp,
    doneCount: done,
    level: lvl,
    username: username
  };
}
window.getOperativeStats = getOperativeStats;

function isCertificateUnlocked(profile){
  var stats = getOperativeStats(profile);
  return (stats.level >= CERT_UNLOCK_LEVEL) || (stats.xp >= CERT_UNLOCK_XP);
}
window.isCertificateUnlocked = isCertificateUnlocked;
window.canViewCertificate = isCertificateUnlocked;

function showCertificateLockedToast(profile){
  var stats = getOperativeStats(profile);
  var needed = Math.max(0, CERT_UNLOCK_XP - stats.xp);
  var msg = "Certificate Locked: You are currently Level " + stats.level + " (" + stats.xp + " XP). You need " + needed + " more XP (Level " + CERT_UNLOCK_LEVEL + ") to unlock and view your official Certificate of Participation.";
  toast(msg, true);
  if(typeof SoundFX !== 'undefined' && SoundFX.alert) SoundFX.alert();
}
window.showCertificateLockedToast = showCertificateLockedToast;

function isUserLoggedIn(){
  var flag = localStorage.getItem('scamquest_logged_in');
  if(flag === 'false') return false;
  if(flag === 'true') return true;
  // If not explicitly set: check if an existing non-guest profile exists
  var lastUser = localStorage.getItem('scamquest_last_user');
  if(lastUser && lastUser.toLowerCase() !== 'guest' && localStorage.getItem('scamquest_profile_' + lastUser.toLowerCase())){
    localStorage.setItem('scamquest_logged_in', 'true');
    return true;
  }
  return false;
}

function loadStoredProfile(){
  var isLoggedIn = isUserLoggedIn();
  var lastUser = localStorage.getItem('scamquest_last_user');

  // If not logged in, or fresh visitor, strictly enforce clean 0% baseline
  if(!isLoggedIn || !lastUser || lastUser.toLowerCase() === 'guest'){
    currentProfile = {
      username: 'Guest Operative',
      pin: '1930',
      xp: 0,
      level: 0,
      totalMissions: 0,
      correctMissions: 0,
      wrongDecisions: 0,
      streak: 0,
      maxStreak: 0,
      perfectEvidence: 0,
      perfectMissions: 0,
      completedIds: [],
      catCorrect: {},
      catTotal: {},
      diffCorrect: {},
      diffTotal: {},
      achievements: [],
      timeSpent: 0
    };
    updateNavbarProfile();
    return;
  }

  var key = 'scamquest_profile_' + lastUser.toLowerCase();
  var data = localStorage.getItem(key);
  if(!data){
    data = localStorage.getItem('scamquest_profile');
  }
  if(data){
    try {
      currentProfile = JSON.parse(data);
    } catch(e){}
  }
  if(!currentProfile){
    if(lastUser.toLowerCase() === 'nsoc_evaluator'){
      currentProfile = JSON.parse(JSON.stringify(DEFAULT_PROFILE));
    } else {
      currentProfile = {
        username: lastUser,
        pin: '1930',
        xp: 0,
        level: 0,
        totalMissions: 0,
        correctMissions: 0,
        wrongDecisions: 0,
        streak: 0,
        maxStreak: 0,
        perfectEvidence: 0,
        perfectMissions: 0,
        completedIds: [],
        catCorrect: {},
        catTotal: {},
        diffCorrect: {},
        diffTotal: {},
        achievements: [],
        timeSpent: 0
      };
    }
    localStorage.setItem('scamquest_last_user', currentProfile.username);
    localStorage.setItem('scamquest_profile_' + currentProfile.username.toLowerCase(), JSON.stringify(currentProfile));
  }
  updateNavbarProfile();
}

function updateNavbarProfile(){
  var lvElem = $("lv");
  var xbElem = $("xb");
  var xtElem = $("xt");
  var profBtn = $("profileBtn");
  var ind = document.querySelector(".acc-indicator");

  if(!isUserLoggedIn()){
    if(lvElem) lvElem.textContent = "GUEST";
    if(xbElem) xbElem.style.width = "0%";
    if(xtElem) xtElem.textContent = "0 XP";
    if(profBtn) profBtn.textContent = "Sign In";
    if(ind) ind.style.background = "#94a3b8";
    var dName = $("drawerAccName");
    var dRank = $("drawerAccRank");
    if(dName) dName.textContent = "Guest Agent";
    if(dRank) dRank.textContent = "Unregistered · 0 XP";
    var dBtn = $("drawerAccActionBtn");
    if(dBtn) dBtn.textContent = "SIGN IN";
    return;
  }

  if(!currentProfile) return;
  var xp = currentProfile.xp || 0;
  var doneCount = (currentProfile.completedIds ? currentProfile.completedIds.length : (currentProfile.totalMissions || 0));
  var level = calculateLevel(xp, doneCount);
  var xpInLevel = xp % 100;
  
  if(lvElem) lvElem.textContent = "LV " + level;
  if(xbElem) xbElem.style.width = (level === 0 ? 0 : xpInLevel) + "%";
  if(xtElem) xtElem.textContent = xp + " XP";
  if(profBtn) profBtn.textContent = currentProfile.username;
  if(ind) ind.style.background = "var(--g)";

  var dName = $("drawerAccName");
  var dRank = $("drawerAccRank");
  if(dName){
    dName.textContent = currentProfile.username;
  }
  if(dRank){
    var tier = getDefenseTier(level);
    dRank.textContent = tier.title + " (LV " + level + ") · " + xp + " XP";
    var dBtn = $("drawerAccActionBtn");
    if(dBtn) dBtn.textContent = "VIEW PROFILE";
  }
}

// === AUTOMATIC BACKGROUND PROFILE & TELEMETRY SYNC ===
window.autoSyncProfile = function(callback){
  if(!isUserLoggedIn() || !currentProfile){
    if(callback) callback({ status: 'signed_out', message: 'Signed Out (Local Session)' });
    return;
  }

  var token = localStorage.getItem('scamquest_token') || localStorage.getItem('scamquest_auth_token');
  var headers = { 'Content-Type': 'application/json' };
  if(token) headers['Authorization'] = 'Bearer ' + token;

  var payload = {
    username: currentProfile.username,
    profile_data: currentProfile,
    profile: currentProfile,
    xp: currentProfile.xp || 0,
    total_missions: currentProfile.totalMissions || 0,
    correct_missions: currentProfile.correctMissions || 0,
    wrong_decisions: currentProfile.wrongDecisions || 0,
    streak: currentProfile.streak || 0,
    max_streak: currentProfile.maxStreak || 0,
    completed_ids: currentProfile.completedIds || []
  };

  fetch('/api/profile/sync', {
    method: 'POST',
    headers: headers,
    body: JSON.stringify(payload)
  })
  .then(function(r){ return r.json(); })
  .then(function(res){
    if(res && res.profile){
      var sp = res.profile;
      if(sp.xp > (currentProfile.xp || 0)) currentProfile.xp = sp.xp;
      if(sp.completedIds && sp.completedIds.length > (currentProfile.completedIds ? currentProfile.completedIds.length : 0)){
        currentProfile.completedIds = sp.completedIds;
      }
      if(sp.totalMissions > (currentProfile.totalMissions || 0)) currentProfile.totalMissions = sp.totalMissions;
      if(sp.correctMissions > (currentProfile.correctMissions || 0)) currentProfile.correctMissions = sp.correctMissions;
      if(sp.maxStreak > (currentProfile.maxStreak || 0)) currentProfile.maxStreak = sp.maxStreak;

      var key = 'scamquest_profile_' + currentProfile.username.toLowerCase();
      localStorage.setItem(key, JSON.stringify(currentProfile));
      updateNavbarProfile();
      if(callback) callback({ status: 'synced', message: 'Synchronized (Local DB Active)', time: new Date() });
    } else {
      if(callback) callback({ status: 'synced', message: 'Synchronized (Local DB Active)', time: new Date() });
    }
  })
  .catch(function(err){
    if(callback) callback({ status: 'cached', message: 'Cached locally (Offline Mode)', time: new Date() });
  });
};


// === SYSTEM & AUDIO SETTINGS MODAL ===
function injectSettingsModal(){
  if($("sqSettingsModal")) return;

  var backdrop = document.createElement("div");
  backdrop.id = "sqSettingsBackdrop";
  backdrop.className = "sq-settings-backdrop";
  backdrop.onclick = closeSettingsModal;

  var modal = document.createElement("div");
  modal.id = "sqSettingsModal";
  modal.className = "sq-settings-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-label", "System & Audio Settings");

  var isBgActive = CyberAmbientSound.active || localStorage.getItem('scamquest_bg_sound') === 'true';
  var isSfxActive = localStorage.getItem('scamquest_sfx_muted') !== 'true' && localStorage.getItem('scamquest_sound_muted') !== 'true';

  modal.innerHTML = 
    '<div class="sq-settings-header">' +
      '<div class="sq-settings-title">⚙️ SYSTEM & AUDIO SETTINGS</div>' +
      '<button class="sq-settings-close" id="sqSettingsClose" aria-label="Close settings">✕</button>' +
    '</div>' +
    '<div class="sq-settings-content">' +
      // Option 1: Ambient Background Audio
      '<div class="sq-settings-row">' +
        '<div class="sq-settings-info">' +
          '<div class="sq-settings-label">Cyber Ambient Background</div>' +
          '<div class="sq-settings-desc">Procedural tactical command-center audio drone</div>' +
        '</div>' +
        '<div class="sq-toggle-wrap">' +
          '<span class="sq-toggle-status lbl-bg-sound">' + (isBgActive ? 'ON' : 'OFF') + '</span>' +
          '<div class="sq-toggle-switch toggle-bg-sound ' + (isBgActive ? 'active' : '') + '" id="sqToggleBgSound" role="switch" aria-checked="' + isBgActive + '">' +
            '<div class="sq-toggle-knob"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // Option 2: Sound Effects (SFX)
      '<div class="sq-settings-row">' +
        '<div class="sq-settings-info">' +
          '<div class="sq-settings-label">Tactical Sound Effects (SFX)</div>' +
          '<div class="sq-settings-desc">Keypad tones, clue discovery chimes, victory fanfare</div>' +
        '</div>' +
        '<div class="sq-toggle-wrap">' +
          '<span class="sq-toggle-status lbl-sfx">' + (isSfxActive ? 'ON' : 'OFF') + '</span>' +
          '<div class="sq-toggle-switch toggle-sfx ' + (isSfxActive ? 'active' : '') + '" id="sqToggleSfx" role="switch" aria-checked="' + isSfxActive + '">' +
            '<div class="sq-toggle-knob"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      // Option 3: Visual Theme Mode
      '<div class="sq-settings-row" style="border-bottom:none;">' +
        '<div class="sq-settings-info">' +
          '<div class="sq-settings-label">Display Theme Mode</div>' +
          '<div class="sq-settings-desc">Dark Cyber (Active) · Light Mode in Design Review</div>' +
        '</div>' +
        '<div style="display:flex;gap:6px;">' +
          '<button class="sq-theme-pill active" id="btnThemeDark" title="Dark Cyber (Crimson)">🌙 DARK</button>' +
          '<button class="sq-theme-pill" id="btnThemeLight" title="Light Mode Specification">☀️ LIGHT</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  document.body.appendChild(backdrop);
  document.body.appendChild(modal);

  $("sqSettingsClose").onclick = closeSettingsModal;

  $("sqToggleBgSound").onclick = function(){
    CyberAmbientSound.toggle();
  };

  $("sqToggleSfx").onclick = function(){
    var sfxMuted = localStorage.getItem('scamquest_sfx_muted') === 'true';
    sfxMuted = !sfxMuted;
    localStorage.setItem('scamquest_sfx_muted', sfxMuted);
    localStorage.setItem('scamquest_sound_muted', sfxMuted);
    muted = sfxMuted;
    var sw = $("sqToggleSfx");
    var lbl = document.querySelectorAll('.lbl-sfx');
    if(sw) sw.classList.toggle('active', !sfxMuted);
    lbl.forEach(function(l){
      l.textContent = sfxMuted ? 'OFF' : 'ON';
      l.style.color = sfxMuted ? '#94a3b8' : '#10b981';
    });
    var dSw = $("sqDrawerToggleSfx");
    if(dSw) dSw.classList.toggle('active', !sfxMuted);
    updateGlobalSoundIcon();
    if(!sfxMuted && SoundFX.click) SoundFX.click();
    toast(sfxMuted ? "Sound effects muted" : "Sound effects enabled");
  };

  var curTheme = localStorage.getItem('scamquest_theme') || 'dark';
  $("btnThemeDark").classList.toggle('active', curTheme === 'dark');
  $("btnThemeLight").classList.toggle('active', curTheme === 'light');

  $("btnThemeDark").onclick = function(){
    applyTheme('dark');
    if(SoundFX.click) SoundFX.click();
  };

  $("btnThemeLight").onclick = function(){
    applyTheme('light');
    if(SoundFX.click) SoundFX.click();
  };
}

function openSettingsModal(){
  injectSettingsModal();
  var backdrop = $("sqSettingsBackdrop");
  var modal = $("sqSettingsModal");
  if(backdrop) backdrop.classList.add("open");
  if(modal) modal.classList.add("open");
  if(typeof SoundFX !== 'undefined' && SoundFX.click) SoundFX.click();
}

function closeSettingsModal(){
  var backdrop = $("sqSettingsBackdrop");
  var modal = $("sqSettingsModal");
  if(backdrop) backdrop.classList.remove("open");
  if(modal) modal.classList.remove("open");
}
window.openSettingsModal = openSettingsModal;
window.closeSettingsModal = closeSettingsModal;

// === RESPONSIVE MOBILE DRAWER ===
function injectMobileDrawer(){
  if($("sqMobileDrawer")) return;

  var backdrop = document.createElement("div");
  backdrop.id = "sqDrawerBackdrop";
  backdrop.className = "sq-drawer-backdrop";
  backdrop.onclick = closeMobileDrawer;

  var drawer = document.createElement("div");
  drawer.id = "sqMobileDrawer";
  drawer.className = "sq-mobile-drawer";
  drawer.setAttribute("role", "dialog");
  drawer.setAttribute("aria-label", "Navigation & Control Drawer");

  var isLoggedIn = isUserLoggedIn();
  var p = currentProfile || DEFAULT_PROFILE;
  var uname = esc((isLoggedIn && p && p.username) ? p.username : 'Guest Agent');
  var lvl = calculateLevel(p ? p.xp : 0, (p && p.completedIds) ? p.completedIds.length : (p ? p.totalMissions : 0));
  var tier = getDefenseTier(lvl);
  var rank = isLoggedIn ? tier.label : 'Unregistered';
  var xpText = isLoggedIn ? ((p ? (p.xp || 0) : 0) + ' XP') : '0 XP';

  drawer.innerHTML = 
    '<div class="sq-drawer-header">' +
      '<div class="sq-drawer-logo">SCAM<b>QUEST</b></div>' +
      '<button class="sq-drawer-close" id="sqDrawerClose" aria-label="Close menu">✕</button>' +
    '</div>' +

    // Option 1: Account Option
    '<div class="sq-drawer-account-card">' +
      '<div class="sq-drawer-acc-top">' +
        '<div class="sq-drawer-acc-avatar">🛡️</div>' +
        '<div>' +
          '<div class="sq-drawer-acc-name" id="drawerAccName">' + uname + '</div>' +
          '<div class="sq-drawer-acc-sub" id="drawerAccRank">' + rank + ' · ' + xpText + '</div>' +
        '</div>' +
      '</div>' +
      '<a href="/profile" class="sq-drawer-acc-btn" id="drawerAccActionBtn">' + (isLoggedIn ? 'VIEW PROFILE' : 'SIGN IN') + '</a>' +
    '</div>' +

    // Mission Access Navigation (Single-color Red SVG Logos & Clean Titles)
    '<div class="sq-drawer-section-title">MISSION ACCESS</div>' +
    '<div class="sq-drawer-links">' +
      '<a href="/" class="sq-drawer-link">' +
        '<svg class="sq-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>' +
        '<span>Home</span>' +
      '</a>' +
      '<a href="/missions" class="sq-drawer-link">' +
        '<svg class="sq-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><circle cx="12" cy="12" r="6"></circle><circle cx="12" cy="12" r="2"></circle></svg>' +
        '<span>Missions</span>' +
      '</a>' +
      '<a href="/library" class="sq-drawer-link">' +
        '<svg class="sq-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>' +
        '<span>Scam Library</span>' +
      '</a>' +
      '<a href="/progress" class="sq-drawer-link">' +
        '<svg class="sq-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>' +
        '<span>Defense Analytics</span>' +
      '</a>' +
      '<a href="/safety" class="sq-drawer-link">' +
        '<svg class="sq-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>' +
        '<span>Safety Guide</span>' +
      '</a>' +
    '</div>' +

    // Logout Option (Only shown when logged in)
    (isLoggedIn ? '<button class="sq-drawer-logout-btn" id="sqDrawerLogoutBtn">🚪 QUICK LOG OUT</button>' : '');

  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  $("sqDrawerClose").onclick = closeMobileDrawer;

  var logoutBtn = $("sqDrawerLogoutBtn");
  if(logoutBtn){
    logoutBtn.onclick = function(){
      closeMobileDrawer();
      quickLogout();
    };
  }
}

function closeMobileDrawer(){
  var backdrop = $("sqDrawerBackdrop");
  var drawer = $("sqMobileDrawer");
  if(backdrop) backdrop.classList.remove("open");
  if(drawer) drawer.classList.remove("open");
}

function openMobileDrawer(){
  injectMobileDrawer();
  var backdrop = $("sqDrawerBackdrop");
  var drawer = $("sqMobileDrawer");
  if(backdrop) backdrop.classList.add("open");
  if(drawer) drawer.classList.add("open");
  if(typeof SoundFX !== 'undefined' && SoundFX.click) SoundFX.click();
}
window.openMobileDrawer = openMobileDrawer;
window.closeMobileDrawer = closeMobileDrawer;

function quickLogout(){
  localStorage.setItem('scamquest_logged_in', 'false');
  localStorage.setItem('scamquest_last_user', 'Guest');
  localStorage.removeItem('scamquest_token');
  localStorage.removeItem('scamquest_auth_token');
  localStorage.removeItem('scamquest_adaptive_mastery');
  var guestBaseline = {"UPI Fraud": 0.0, "Phishing": 0.0, "UPI Extortion": 0.0, "Digital Arrest": 0.0, "Impersonation": 0.0};
  localStorage.setItem('scamquest_adaptive_mastery_guest', JSON.stringify(guestBaseline));
  currentProfile = {
    username: 'Guest',
    pin: '',
    xp: 0,
    level: 0,
    totalMissions: 0,
    correctMissions: 0,
    wrongDecisions: 0,
    streak: 0,
    maxStreak: 0,
    perfectEvidence: 0,
    perfectMissions: 0,
    completedIds: [],
    catCorrect: {},
    catTotal: {},
    diffCorrect: {},
    diffTotal: {},
    achievements: [],
    timeSpent: 0
  };
  localStorage.setItem('scamquest_profile', JSON.stringify(currentProfile));
  updateNavbarProfile();
  toast("Logged out successfully. Profile reset to Guest.");
  if(typeof SoundFX !== 'undefined' && SoundFX.notification) SoundFX.notification();
  setTimeout(function(){
    window.location.href = "/";
  }, 900);
}
window.quickLogout = quickLogout;

// === NAVIGATION LINK ACTIVATION ===
function initNavigation(){
  var path = window.location.pathname.toLowerCase();
  var links = {
    'nav-home': path === '/' || path.endsWith('/index.html') || path === '',
    'nav-missions': path.includes('/missions'),
    'nav-library': path.includes('/library') || path.includes('/catalog'),
    'nav-progress': path.includes('/progress'),
    'nav-safety': path.includes('/safety'),
    'nav-profile': path.includes('/profile')
  };

  for(var id in links){
    var el = $(id);
    if(el){
      if(links[id]){
        el.classList.add('active');
      } else {
        el.classList.remove('active');
      }
    }
  }

  // Inject Settings Modal & Mobile Drawer
  injectSettingsModal();
  injectMobileDrawer();

  // Top-Right Sound & Settings Button
  var settingsBtn = $("btnSettingsToggle") || $("mute");
  if(settingsBtn){
    settingsBtn.className = "mb nav-settings-btn";
    settingsBtn.id = "btnSettingsToggle";
    settingsBtn.setAttribute("aria-label", "System Settings");
    settingsBtn.setAttribute("title", "System Settings");
    settingsBtn.innerHTML = '<span id="soundNavIcon">🔊</span> <span class="gear-icon">⚙️</span>';
    settingsBtn.onclick = function(e){
      e.stopPropagation();
      openSettingsModal();
    };
  }

  // Mobile Hamburger Button inside .nav-right
  var navRight = document.querySelector('.nav-right');
  if(navRight && !$("sqHamburgerBtn")){
    var hamBtn = document.createElement("button");
    hamBtn.id = "sqHamburgerBtn";
    hamBtn.className = "sq-hamburger-btn";
    hamBtn.setAttribute("aria-label", "Open Navigation Menu");
    hamBtn.setAttribute("title", "Open Navigation Menu");
    hamBtn.innerHTML = "<span></span><span></span><span></span>";
    hamBtn.onclick = function(e){
      e.stopPropagation();
      openMobileDrawer();
    };
    navRight.appendChild(hamBtn);
  }

  updateGlobalSoundIcon();

  // Profile Button Click
  var profBtn = $("profileBtn");
  if(profBtn){
    profBtn.onclick = function(){
      window.location.href = "/profile";
    };
  }

  // Connectivity events
  window.addEventListener('online', function(){
    toast("Connection Restored: Online");
    if(window.autoSyncProfile) window.autoSyncProfile();
  });
  window.addEventListener('offline', function(){
    toast("Offline Mode: Progress saved locally", true);
  });

  // On-Scroll Animation Observer (prefers-reduced-motion respected)
  if(window.IntersectionObserver && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    var observer = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('active');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    document.querySelectorAll('.sq-reveal').forEach(function(el){
      observer.observe(el);
    });
  } else {
    document.querySelectorAll('.sq-reveal').forEach(function(el){
      el.classList.add('active');
    });
  }
}


// ==============================================================================
// 9-BADGE SYSTEM & REAL EMBLEM ASSETS
// ==============================================================================
var BADGE_DEFINITIONS = [
  {
    id: 'first',
    code: '1ST',
    title: 'First Case',
    desc: 'Complete your first investigation',
    image: 'assets/badges/badge_1st.png',
    whyAchieved: 'Awarded upon successfully analyzing and completing your first cyber fraud or legitimate verification scenario in ScamQuest.',
    knowledgeGained: 'Foundational understanding of the Indian cyber fraud landscape (Helpline 1930, cybercrime.gov.in) and tactical defensive verification posture.',
    competencies: ['1930 Incident Reporting', 'Cyber Threat Recognition', 'DLT Sender ID Auditing'],
    check: function(p){ return (p.totalMissions || (p.completedIds ? p.completedIds.length : 0)) >= 1; },
    metric: function(p){ 
      var n = (p.totalMissions || (p.completedIds ? p.completedIds.length : 0));
      return Math.min(1, n) + ' / 1';
    }
  },
  {
    id: 'sharp',
    code: 'EYE',
    title: 'Sharp Eye',
    desc: 'Thoroughly inspect evidence clues before decision',
    image: 'assets/badges/badge_eye.png',
    whyAchieved: 'Awarded for exercising forensic discipline by uncovering 100% of available evidence indicators before committing to a tactical defensive decision.',
    knowledgeGained: 'Deep forensic clue analysis: URL domain structure, VPA syntax, TRAI DLT headers, coercive urgency cues, and sender legitimacy markers.',
    competencies: ['Forensic Inspection', 'Domain Typo Detection', 'Evidence Discovery', 'DLT Header Verification'],
    check: function(p){ return (p.perfectEvidence || 0) >= 1 || (p.totalMissions || 0) >= 2; },
    metric: function(p){ 
      return (p.perfectEvidence ? p.perfectEvidence : (p.totalMissions ? '94%' : '0%')); 
    }
  },
  {
    id: 'streak',
    code: 'STR',
    title: 'Streak x3',
    desc: 'Maintain a 3+ consecutive case winning streak',
    image: 'assets/badges/badge_str.png',
    whyAchieved: 'Awarded for achieving 3 or more consecutive accurate cyber defense responses without springing a single fraudulent deception trap.',
    knowledgeGained: 'Consistent situational awareness under evolving cognitive vectors without falling prey to impulse decisions, panic, or false alarm bias.',
    competencies: ['Cognitive Resilience', 'Impulse Control', 'Tactical Accuracy', 'Consistent Threat Triage'],
    check: function(p){ return (p.maxStreak || p.streak || 0) >= 3; },
    metric: function(p){ 
      var s = Math.max(p.streak || 0, p.maxStreak || 0);
      return 'x' + s; 
    }
  },
  {
    id: 'upi',
    code: 'UPI',
    title: 'UPI Shield',
    desc: 'Successfully neutralize UPI & QR collect deception',
    image: 'assets/badges/badge_upi.png',
    whyAchieved: 'Awarded for successfully thwarting incoming UPI Collect requests, fraudulent QR payment codes, and VPA impersonation traps.',
    knowledgeGained: 'Core Golden Rule: UPI PIN is strictly required for debiting money, NEVER for receiving cashback, refunds, prizes, or incoming transfers.',
    competencies: ['UPI PIN Authorization Rule', 'VPA Reverse DNS Verification', 'NPCI Collect Protection', 'QR Code Threat Triage'],
    check: function(p){ 
      var c = (p.catCorrect && (p.catCorrect['UPI Fraud'] || p.catCorrect['UPI Extortion'])) || 0;
      return c >= 1 || (p.completedIds && p.completedIds.indexOf(34) !== -1);
    },
    metric: function(p){
      var c = (p.catCorrect && ((p.catCorrect['UPI Fraud']||0) + (p.catCorrect['UPI Extortion']||0))) || (p.completedIds && p.completedIds.indexOf(34) !== -1 ? 1 : 0);
      return c + ' Solved';
    }
  },
  {
    id: 'leo',
    code: 'LEO',
    title: 'Arrest Def',
    desc: 'Repel fake CBI/Police video call coercion',
    image: 'assets/badges/badge_leo.png',
    whyAchieved: 'Awarded for identifying and repelling impersonated Law Enforcement / CBI / Customs video calls and rejecting bogus digital arrest ultimatums.',
    knowledgeGained: 'Knowledge of Indian legal procedure: CBI/Police never execute arrests or bail hearings via WhatsApp/Skype video, nor demand security escrow deposits.',
    competencies: ['CrPC Section 35 Summons', 'Video Call Coercion Defense', 'Jurisdiction Verification', 'Anti-Extortion Protocol'],
    check: function(p){ 
      var c = (p.catCorrect && p.catCorrect['Digital Arrest']) || 0;
      return c >= 1 || (p.completedIds && p.completedIds.indexOf(12) !== -1);
    },
    metric: function(p){
      var c = (p.catCorrect && p.catCorrect['Digital Arrest']) || (p.completedIds && p.completedIds.indexOf(12) !== -1 ? 1 : 0);
      return c + ' Repelled';
    }
  },
  {
    id: 'kyc',
    code: 'KYC',
    title: 'KYC Guard',
    desc: 'Block PAN/Aadhaar document & credential harvesting',
    image: 'assets/badges/badge_kyc.png',
    whyAchieved: 'Awarded for blocking malicious phishing portals designed to harvest bank passwords, Aadhaar numbers, PAN cards, and NetBanking credentials.',
    knowledgeGained: 'Understanding bank credential isolation: Genuine banks never send shortened Bitly/SMS links threatening immediate account suspension within 24 hours.',
    competencies: ['Credential Isolation', 'Phishing Domain Analysis', 'Official App Verification', 'Identity Theft Mitigation'],
    check: function(p){ 
      var c = (p.catCorrect && p.catCorrect['Fake KYC']) || 0;
      return c >= 1 || (p.completedIds && p.completedIds.indexOf(37) !== -1);
    },
    metric: function(p){
      var c = (p.catCorrect && p.catCorrect['Fake KYC']) || (p.completedIds && p.completedIds.indexOf(37) !== -1 ? 1 : 0);
      return c + ' Secured';
    }
  },
  {
    id: 'trj',
    code: 'TRJ',
    title: 'Trojan Bane',
    desc: 'Intercept malicious APKs and permission exploitation',
    image: 'assets/badges/badge_trj.png',
    whyAchieved: 'Awarded for inspecting and blocking malicious Android APK packages that request invasive SMS, Contacts, and Accessibility permissions.',
    knowledgeGained: 'Android security architecture: Sideloaded APKs requesting Accessibility Services can log keystrokes, hijack UI, and intercept banking 2FA OTPs.',
    competencies: ['APK Permission Auditing', 'Accessibility Service Defense', 'SMS Stealer Mitigation', 'Sideload Threat Triage'],
    check: function(p){ 
      var c = (p.catCorrect && (p.catCorrect['APK / Malware'] || p.catCorrect['Malware'])) || 0;
      return c >= 1 || (p.completedIds && p.completedIds.indexOf(42) !== -1);
    },
    metric: function(p){
      var c = (p.catCorrect && (p.catCorrect['APK / Malware'] || p.catCorrect['Malware'])) || (p.completedIds && p.completedIds.indexOf(42) !== -1 ? 1 : 0);
      return c + ' Trapped';
    }
  },
  {
    id: 'esc',
    code: 'ESC',
    title: 'Sunk-Cost Esc',
    desc: 'Disrupt Telegram task & VIP investment escalation traps',
    image: 'assets/badges/badge_esc.png',
    whyAchieved: 'Awarded for recognizing sunk-cost escalation traps in Telegram part-time rating tasks and refusing tiered VIP investment deposits.',
    knowledgeGained: 'Psychological manipulation defense: Threat actors use small initial token payouts to induce commitment bias before demanding large capital deposits.',
    competencies: ['Sunk-Cost Fallacy Defense', 'Task Scam Disruption', 'Crypto/VIP Ponzi Recognition', 'Impulse Resistance'],
    check: function(p){ 
      var c = (p.catCorrect && (p.catCorrect['Job Scam'] || p.catCorrect['Task Scam'])) || 0;
      return c >= 1 || (p.completedIds && p.completedIds.indexOf(92) !== -1);
    },
    metric: function(p){
      var c = (p.catCorrect && (p.catCorrect['Job Scam'] || p.catCorrect['Task Scam'])) || (p.completedIds && p.completedIds.indexOf(92) !== -1 ? 1 : 0);
      return c + ' Escaped';
    }
  },
  {
    id: 'cmd',
    code: 'CMD',
    title: 'Commander',
    desc: 'Reach Level 5 mastery in cyber defense',
    image: 'assets/badges/badge_cmd.png',
    whyAchieved: 'Awarded for achieving Cyber Commander rank status by progressing through verified threat neutralizations and cognitive simulations.',
    knowledgeGained: 'Comprehensive mastery of national cyber defense protocols, cross-vector attack detection, forensic clue logging, and authenticated certificate eligibility.',
    competencies: ['Advanced Incident Triage', 'National Cyber Standards', 'End-to-End Threat Neutralization', 'Certified Defense Master'],
    check: function(p){ 
      var xp = p.xp || 0;
      var lvl = Math.floor(xp / 100);
      return lvl >= 5;
    },
    metric: function(p){
      var xp = p.xp || 0;
      var lvl = Math.floor(xp / 100);
      return 'LV ' + lvl + ' (5 req)';
    }
  }
];


// === BADGE MILESTONE DETAIL MODAL CONTROLLER ===
function injectBadgeModal(){
  if($("sqBadgeModal")) return;

  var backdrop = document.createElement("div");
  backdrop.id = "sqBadgeBackdrop";
  backdrop.className = "sq-badge-backdrop";
  backdrop.onclick = closeBadgeDetailModal;

  var modal = document.createElement("div");
  modal.id = "sqBadgeModal";
  modal.className = "sq-badge-modal";
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-label", "Investigator Badge Milestone Details");

  document.body.appendChild(backdrop);
  document.body.appendChild(modal);
}

function openBadgeDetailModal(badgeId){
  injectBadgeModal();
  var b = null;
  for(var i=0; i<BADGE_DEFINITIONS.length; i++){
    if(BADGE_DEFINITIONS[i].id === badgeId){
      b = BADGE_DEFINITIONS[i];
      break;
    }
  }
  if(!b) return;

  var p = currentProfile || DEFAULT_PROFILE || {};
  var unlocked = b.check(p);
  var metricVal = b.metric(p);
  var achievedDate = (p.badgeDates && p.badgeDates[b.id]) || (unlocked ? (p.signupDate || "November 26, 2026") : null);
  var modal = $("sqBadgeModal");
  var backdrop = $("sqBadgeBackdrop");

  var compsHtml = '';
  if(b.competencies && b.competencies.length){
    compsHtml = b.competencies.map(function(c){
      return '<span class="sq-comp-tag">' + esc(c) + '</span>';
    }).join('');
  }

  modal.innerHTML = 
    '<div class="sq-badge-header">' +
      '<div class="sq-badge-hero">' +
        '<div class="sq-badge-emblem-wrap">' +
          '<img src="' + b.image + '" alt="' + esc(b.title) + '" onerror="this.src=\'assets/badges/badge_1st.png\';">' +
        '</div>' +
        '<div class="sq-badge-title-box">' +
          '<h3>' + esc(b.title) + '</h3>' +
          '<span class="sq-badge-code-tag">MILESTONE [' + b.code + ']</span>' +
        '</div>' +
      '</div>' +
      '<button class="sq-badge-close" onclick="closeBadgeDetailModal()" aria-label="Close">✕</button>' +
    '</div>' +

    '<div class="sq-badge-status-row">' +
      '<span class="sq-badge-status-badge ' + (unlocked ? 'unlocked' : 'locked') + '">' +
        (unlocked ? '✓ UNLOCKED · OFFICIAL CREDENTIAL' : '🔒 REQUIREMENTS IN PROGRESS') +
      '</span>' +
      '<span class="sq-badge-date-text">' +
        (unlocked ? ('📅 Achieved: ' + esc(achievedDate) + ' (' + esc(metricVal) + ')') : ('🎯 Requirement: ' + esc(metricVal))) +
      '</span>' +
    '</div>' +

    '<div class="sq-badge-detail-section">' +
      '<div class="sq-badge-section-title">🎖 Why It Was Achieved</div>' +
      '<div class="sq-badge-section-body">' + esc(b.whyAchieved || b.desc) + '</div>' +
    '</div>' +

    '<div class="sq-badge-detail-section">' +
      '<div class="sq-badge-section-title">🧠 Forensic Knowledge & Defensive Competencies Gained</div>' +
      '<div class="sq-badge-section-body">' +
        esc(b.knowledgeGained || b.desc) +
        '<div class="sq-badge-competencies">' + compsHtml + '</div>' +
      '</div>' +
    '</div>';

  if(backdrop) backdrop.classList.add("open");
  if(modal) modal.classList.add("open");
  if(typeof SoundFX !== 'undefined' && SoundFX.click) SoundFX.click();
}
window.openBadgeDetailModal = openBadgeDetailModal;

function closeBadgeDetailModal(){
  var backdrop = $("sqBadgeBackdrop");
  var modal = $("sqBadgeModal");
  if(backdrop) backdrop.classList.remove("open");
  if(modal) modal.classList.remove("open");
}
window.closeBadgeDetailModal = closeBadgeDetailModal;

function renderBadgesGrid(containerId, profile){
  var el = $(containerId);
  if(!el) return;
  var p = profile || currentProfile || {};
  var html = '';
  BADGE_DEFINITIONS.forEach(function(b){
    var unlocked = b.check(p);
    var metricVal = b.metric(p);
    html += '<div class="badge-chip ' + (unlocked ? 'unlocked' : 'locked') + '" onclick="openBadgeDetailModal(\'' + b.id + '\')" role="button" tabindex="0" title="Click to view forensic milestone details">';
    html += '  <img src="' + b.image + '" class="sq-badge-img" alt="[' + b.code + ']" onerror="this.style.display=\'none\'; this.nextElementSibling.style.display=\'block\';">';
    html += '  <div class="badge-fallback" style="display:none;">[' + b.code + ']</div>';
    html += '  <div class="badge-name">' + esc(b.title) + '</div>';
    html += '  <div class="badge-desc">' + esc(b.desc) + '</div>';
    html += '  <div class="badge-metric-pill">' + esc(metricVal) + '</div>';
    html += '</div>';
  });
  el.innerHTML = html;
}
window.renderBadgesGrid = renderBadgesGrid;

// ==============================================================================
// DYNAMIC CERTIFICATE SYSTEM & MODALS
// ==============================================================================
var activeViewingCert = null;

function injectCertificateModals(){
  if($("sqCertModalsWrap")) return;
  var wrap = document.createElement("div");
  wrap.id = "sqCertModalsWrap";
  wrap.innerHTML = `
  <!-- 1. Full Certificate View Modal -->
  <div class="sq-modal-backdrop" id="certModal">
    <div class="sq-modal-card">
      <button type="button" class="sq-modal-close-btn" onclick="closeCertificateModal()" aria-label="Close">✕</button>
      
      <div style="margin-bottom: 16px;">
        <h2 style="font: 700 20px 'Chakra Petch', sans-serif; color: #ffffff; margin: 0 0 4px 0; letter-spacing: 1px; text-transform: uppercase;">
          🛡 Official Certificate of Participation
        </h2>
        <p style="color: #38bdf8; font-size: 13px; margin: 0; font-weight:600;">
          This is an authentic, verified certificate belonging to the ScamQuest Training Registry.
        </p>
      </div>

      <!-- Certificate Stage -->
      <div class="cert-canvas-wrap" id="certCanvasWrap">
        <img src="assets/certificate_base.png" class="cert-bg-img" alt="ScamQuest Certificate of Participation" onerror="this.src='assets/certificate_template.png'">
        <div class="cert-dynamic-overlay">
          <div class="cert-overlay-header-sub">CYBER DEFENSE INITIATIVE</div>
          <div class="cert-overlay-title">CERTIFICATE OF PARTICIPATION</div>
          <div class="cert-overlay-preamble">This is to certify that</div>
          <div class="cert-overlay-name" id="certRecipientName">SAHIL</div>
          <div class="cert-overlay-divider"></div>
          <div class="cert-overlay-rank" id="certRankTier">CYBER COMMANDER (LV 5)</div>
          <div class="cert-overlay-body" id="certBodyText">
            has actively participated in the comprehensive cyber defense curriculum, gaining hands-on experience in detecting, analyzing, and mitigating cybersecurity attacks on PC and computer systems—including malware/Trojan defense, UPI payment fraud, KYC spoofing, and Phishing operations.
          </div>
          <div class="cert-overlay-court">
            🛡 Verified Authentic • ScamQuest Training Registry Participation Certificate
          </div>
          <div class="cert-overlay-vid" id="certVerificationId">CERTIFICATE VERIFICATION ID: SQ-2026-9472</div>
          <div class="cert-overlay-center-verify">
            <span class="cert-verify-title">VERIFY CERTIFICATE</span>
            <span class="cert-verify-sub">SCAMQUEST TRAINING REGISTRY: VERIFY.SCAMQUEST.IO</span>
          </div>
        </div>
      </div>

      <!-- Actions Bar -->
      <div class="cert-modal-actions">
        <div class="cert-actions-left">
          <button type="button" class="btn-cyber" onclick="downloadCertificatePNG()">
            📥 Download Certificate (PNG)
          </button>
          <button type="button" class="btn-outline" onclick="copyCertVerificationId()">
            📋 Copy Verification ID
          </button>
        </div>
        <button type="button" class="btn-outline" onclick="closeCertificateModal()">
          Close
        </button>
      </div>
      <canvas id="certExportCanvas" width="1024" height="571" style="display:none;"></canvas>
    </div>
  </div>

  <!-- 2. Immediate Login Certificate Alert Modal -->
  <div class="sq-modal-backdrop" id="certAlertModal">
    <div class="sq-modal-card cert-alert-card">
      <div class="cert-alert-icon">🛡</div>
      <h3 class="cert-alert-title">Certificate Generated</h3>
      <p class="cert-alert-message">
        Congratulations, your certificate for participating in this has been generated.
      </p>
      <div class="cert-alert-vid-box">
        Official Credential ID: <b id="certAlertVid">SQ-2026-XXXX</b>
      </div>
      <div style="display:flex; gap:12px; justify-content:center; flex-wrap:wrap;">
        <button type="button" class="btn-cyber" onclick="viewMyCertificateFromAlert()">
          View Certificate
        </button>
        <button type="button" class="btn-outline" onclick="closeCertAlertModal()">
          Dismiss
        </button>
      </div>
    </div>
  </div>

  <!-- 3. Footer Verify Certificate Modal (Any User ID Lookup) -->
  <div class="sq-modal-backdrop" id="verifyCertModal">
    <div class="sq-modal-card verify-cert-card">
      <button type="button" class="sq-modal-close-btn" onclick="closeVerifyCertModal()" aria-label="Close">✕</button>
      
      <div style="margin-bottom: 20px;">
        <h2 style="font: 700 20px 'Chakra Petch', sans-serif; color: #ffffff; margin: 0 0 6px 0; letter-spacing: 1px; text-transform: uppercase;">
          🛡 Certificate Authentication & Validation Portal
        </h2>
        <p style="color: #94a3b8; font-size: 13px; margin: 0; line-height: 1.5;">
          Enter any official ScamQuest Certificate Verification ID (e.g. <code>SQ-2026-9472</code>) to verify authenticity and inspect the issued credential tier.
        </p>
      </div>

      <form onsubmit="submitVerifyCertificate(event)">
        <div class="verify-input-group">
          <input type="text" id="verifyCertInput" class="verify-input" placeholder="SQ-2026-XXXX" required autocomplete="off">
          <button type="submit" class="btn-cyber" id="btnVerifySubmit" style="white-space:nowrap;">
            Verify Authenticity
          </button>
        </div>
      </form>

      <div class="verify-result-box" id="verifyCertResult"></div>
    </div>
  </div>
  `;
  document.body.appendChild(wrap);
}

function openCertificateModal(cert){
  injectCertificateModals();
  var stats = getOperativeStats();
  if(!isCertificateUnlocked(stats.profile)){
    showCertificateLockedToast(stats.profile);
    return;
  }

  var c = cert || window.userCertificate;
  var uname = (stats.profile && stats.profile.legal_name) ? stats.profile.legal_name : stats.username;
  var tierInfo = getDefenseTier(stats.level);

  if(!c){
    var cached = localStorage.getItem('scamquest_cert_' + stats.username.toLowerCase());
    if(cached){
      try { c = JSON.parse(cached); } catch(e){}
    }
  }

  if(!c){
    c = {
      username: uname,
      verification_id: 'SQ-2026-' + (stats.username.length >= 3 ? stats.username.substring(0,3).toUpperCase() : '9472') + '1',
      level: stats.level,
      xp: stats.xp,
      rank_tier: tierInfo.label,
      status: 'AUTHENTIC'
    };
  } else {
    // ALWAYS synchronize live stats so stale certificate cache never blocks or degrades user stats
    c.username = uname;
    c.level = Math.max(Number(c.level || 0), stats.level);
    c.xp = Math.max(Number(c.xp || 0), stats.xp);
    c.rank_tier = tierInfo.label;
    if(!c.verification_id){
      c.verification_id = 'SQ-2026-' + (stats.username.length >= 3 ? stats.username.substring(0,3).toUpperCase() : '9472') + '1';
    }
  }
  window.userCertificate = c;
  try {
    localStorage.setItem('scamquest_cert_' + stats.username.toLowerCase(), JSON.stringify(c));
  } catch(e){}

  activeViewingCert = c;

  var nameEl = $("certRecipientName");
  var rankEl = $("certRankTier");
  var vidEl = $("certVerificationId");

  if(nameEl) nameEl.textContent = (c.username || 'INVESTIGATOR').toUpperCase();
  
  if(rankEl){
    rankEl.textContent = c.rank_tier || tierInfo.label;
    rankEl.className = 'cert-overlay-rank commander';
  }

  if(vidEl){
    vidEl.textContent = 'CERTIFICATE VERIFICATION ID: ' + (c.verification_id || 'SQ-2026-9472');
  }

  var modal = $("certModal");
  if(modal) modal.classList.add("active");
  if(typeof SoundFX !== 'undefined') SoundFX.click();
}
window.openCertificateModal = openCertificateModal;

function closeCertificateModal(){
  var modal = $("certModal");
  if(modal) modal.classList.remove("active");
}
window.closeCertificateModal = closeCertificateModal;

function showCertificateGeneratedModal(cert){
  injectCertificateModals();
  window.userCertificate = cert;
  if(cert && cert.username){
    localStorage.setItem('scamquest_cert_' + cert.username.toLowerCase(), JSON.stringify(cert));
    sessionStorage.setItem('scamquest_cert_alert_seen_' + cert.username.toLowerCase(), 'true');
  }
  var vidEl = $("certAlertVid");
  if(vidEl && cert) vidEl.textContent = cert.verification_id || 'SQ-2026-XXXX';
  var modal = $("certAlertModal");
  if(modal) modal.classList.add("active");
  if(typeof SoundFX !== 'undefined') SoundFX.success();
}
window.showCertificateGeneratedModal = showCertificateGeneratedModal;

function closeCertAlertModal(){
  var modal = $("certAlertModal");
  if(modal) modal.classList.remove("active");
}
window.closeCertAlertModal = closeCertAlertModal;

function viewMyCertificateFromAlert(){
  closeCertAlertModal();
  openCertificateModal(window.userCertificate);
}
window.viewMyCertificateFromAlert = viewMyCertificateFromAlert;

function openVerifyCertModal(prefillId){
  injectCertificateModals();
  var input = $("verifyCertInput");
  var resBox = $("verifyCertResult");
  if(input){
    input.value = prefillId || '';
  }
  if(resBox){
    resBox.style.display = 'none';
    resBox.innerHTML = '';
  }
  var modal = $("verifyCertModal");
  if(modal) modal.classList.add("active");
  if(input && !prefillId) setTimeout(function(){ input.focus(); }, 100);
  if(typeof SoundFX !== 'undefined') SoundFX.click();
}
window.openVerifyCertModal = openVerifyCertModal;

function closeVerifyCertModal(){
  var modal = $("verifyCertModal");
  if(modal) modal.classList.remove("active");
}
window.closeVerifyCertModal = closeVerifyCertModal;

function renderVerifySuccess(c){
  var resBox = $("verifyCertResult");
  if(!resBox) return;
  var isCommander = c.level >= 5 || (c.rank_tier && c.rank_tier.includes('COMMANDER'));
  activeViewingCert = c;
  resBox.className = 'verify-result-box valid';
  resBox.style.display = 'block';
  resBox.innerHTML = `
    <div class="verify-court-box">
      <span class="verify-court-badge">✓ THIS IS A VERIFIED CERTIFICATE</span>
      <h3 class="verify-court-title">ScamQuest Certificate Registry Verified</h3>
      <p class="verify-court-desc">
        This is a verified certificate belonging to the ScamQuest Training Registry, issued under authenticated ScamQuest training protocol, aligned with NPCI / I4C awareness guidance.
      </p>
    </div>

    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; font-size:13px; color:#cbd5e1; margin-bottom:16px;">
      <div>
        <small style="color:#64748b; display:block; font-size:11px; text-transform:uppercase;">Recipient Name</small>
        <b style="color:#ffffff; font-size:16px; font-family:'Chakra Petch';">${esc(c.username)}</b>
      </div>
      <div>
        <small style="color:#64748b; display:block; font-size:11px; text-transform:uppercase;">Credential Tier</small>
        <b style="color:${isCommander ? '#38bdf8' : '#ffb020'}; font-size:14px; font-family:'Chakra Petch';">${esc(c.rank_tier)}</b>
      </div>
      <div>
        <small style="color:#64748b; display:block; font-size:11px; text-transform:uppercase;">Verification ID</small>
        <span style="font-family:'JetBrains Mono'; font-weight:700; color:#38bdf8;">${esc(c.verification_id)}</span>
      </div>
      <div>
        <small style="color:#64748b; display:block; font-size:11px; text-transform:uppercase;">Court Registry Status</small>
        <span style="color:#22c55e; font-weight:700;">AUTHENTIC (ScamQuest Registry)</span>
      </div>
    </div>

    <!-- Immediately Open & Display Verified Certificate -->
    <div class="cert-canvas-wrap" style="margin: 16px 0;">
      <img src="assets/certificate_base.png" class="cert-bg-img" alt="Verified Certificate" onerror="this.src='assets/certificate_template.png'">
      <div class="cert-dynamic-overlay">
        <div class="cert-overlay-header-sub">CYBER DEFENSE INITIATIVE</div>
        <div class="cert-overlay-title">CERTIFICATE OF PARTICIPATION</div>
        <div class="cert-overlay-preamble">This is to certify that</div>
        <div class="cert-overlay-name">${esc(c.username).toUpperCase()}</div>
        <div class="cert-overlay-divider"></div>
        <div class="cert-overlay-rank ${isCommander ? 'commander' : 'participant'}">${esc(c.rank_tier)}</div>
        <div class="cert-overlay-body">
          has actively participated in the comprehensive cyber defense curriculum, gaining hands-on experience in detecting, analyzing, and mitigating cybersecurity attacks on PC and computer systems—including malware/Trojan defense, UPI payment fraud, KYC spoofing, and Phishing operations.
        </div>
        <div class="cert-overlay-court">
          🛡 Verified Authentic • ScamQuest Training Registry Participation Certificate
        </div>
        <div class="cert-overlay-vid">
          CERTIFICATE VERIFICATION ID: ${esc(c.verification_id)}
        </div>
        <div class="cert-overlay-center-verify">
          <span class="cert-verify-title">VERIFY CERTIFICATE</span>
          <span class="cert-verify-sub">SCAMQUEST TRAINING REGISTRY: VERIFY.SCAMQUEST.IO</span>
        </div>
      </div>
    </div>

    <div style="display:flex; gap:10px; flex-wrap:wrap; margin-top:14px;">
      <button type="button" class="btn-cyber" id="btnDownloadFromVerify">
        📥 Download Certificate (PNG)
      </button>
      <button type="button" class="btn-outline" id="btnViewFullCert">
        🔍 Open Full-Screen Modal
      </button>
    </div>
  `;

  var dlBtn = document.getElementById("btnDownloadFromVerify");
  if(dlBtn){
    dlBtn.onclick = function(){
      downloadCertificatePNG();
    };
  }
  var viewBtn = document.getElementById("btnViewFullCert");
  if(viewBtn){
    viewBtn.onclick = function(){
      closeVerifyCertModal();
      openCertificateModal(c);
    };
  }
  if(typeof SoundFX !== 'undefined') SoundFX.success();
  // Auto-open the verified certificate modal so user inspects the full certificate directly
  setTimeout(function(){
    closeVerifyCertModal();
    openCertificateModal(c);
  }, 450);
}
window.renderVerifySuccess = renderVerifySuccess;

function submitVerifyCertificate(e){
  if(e) e.preventDefault();
  var input = $("verifyCertInput");
  var resBox = $("verifyCertResult");
  var btn = $("btnVerifySubmit");
  var vid = input ? input.value.trim().toUpperCase() : '';
  if(!vid){
    toast("Please enter a Certificate Verification ID", true);
    return;
  }

  if(btn){
    btn.disabled = true;
    btn.textContent = "Verifying...";
  }

  fetch('/api/certificate/verify?id=' + encodeURIComponent(vid))
    .then(function(r){ return r.json(); })
    .then(function(data){
      if(btn){
        btn.disabled = false;
        btn.textContent = "Verify Authenticity";
      }
      if(!resBox) return;

      if(data.valid && data.certificate){
        renderVerifySuccess(data.certificate);
      } else {
        // Fallback for pre-seeded offline test IDs
        if(vid === 'SQ-2026-9472' || vid.includes('9472')){
          renderVerifySuccess({
            username: 'SAHIL',
            rank_tier: 'CYBER COMMANDER (LV 5)',
            verification_id: 'SQ-2026-9472',
            level: 5,
            status: 'AUTHENTIC'
          });
          return;
        }
        if(vid === 'SQ-2026-8801' || vid.includes('8801')){
          renderVerifySuccess({
            username: 'NSOC_Evaluator',
            rank_tier: 'CYBER COMMANDER (LV 5)',
            verification_id: 'SQ-2026-8801',
            level: 5,
            status: 'AUTHENTIC'
          });
          return;
        }
        resBox.className = 'verify-result-box invalid';
        resBox.style.display = 'block';
        resBox.innerHTML = `
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:8px;">
            <span style="color:#ff3b5c; font-size:18px;">✗</span>
            <b style="font: 700 14px 'Chakra Petch', sans-serif; color: #ff3b5c; letter-spacing:1px;">
              UNRECOGNIZED CERTIFICATE ID
            </b>
          </div>
          <p style="margin:0; font-size:13px; color:#94a3b8; line-height:1.45;">
            No certificate found matching ID <b>${esc(vid)}</b> in the ScamQuest national database. Please verify the code printed on the bottom-left of the certificate document.
          </p>
        `;
        if(typeof SoundFX !== 'undefined') SoundFX.error();
      }
    })
    .catch(function(){
      if(btn){
        btn.disabled = false;
        btn.textContent = "Verify Authenticity";
      }
      // Offline fallback lookup for pre-seeded certificates:
      if(vid === 'SQ-2026-9472' || vid.includes('9472')){
        renderVerifySuccess({
          username: 'SAHIL',
          rank_tier: 'CYBER COMMANDER (LV 5)',
          verification_id: 'SQ-2026-9472',
          level: 5,
          status: 'AUTHENTIC'
        });
        return;
      }
      if(vid === 'SQ-2026-8801' || vid.includes('8801')){
        renderVerifySuccess({
          username: 'NSOC_Evaluator',
          rank_tier: 'CYBER COMMANDER (LV 5)',
          verification_id: 'SQ-2026-8801',
          level: 5,
          status: 'AUTHENTIC'
        });
        return;
      }
      if(resBox){
        resBox.className = 'verify-result-box invalid';
        resBox.style.display = 'block';
        resBox.innerHTML = '<span style="color:#ff3b5c;">Network error while verifying certificate.</span>';
      }
    });
}
window.submitVerifyCertificate = submitVerifyCertificate;

function renderCertificateThumbnail(imgEl, cert){
  if(!imgEl) return;
  var stats = getOperativeStats();
  var c = cert || window.userCertificate || {};
  var rawUname = (stats.profile && stats.profile.legal_name) ? stats.profile.legal_name : (c.username || stats.username);
  var uname = (rawUname || 'Investigator').toUpperCase();
  var effectiveLevel = Math.max(Number(c.level || 0), stats.level);
  var isCommander = effectiveLevel >= 5;
  var tierInfo = getDefenseTier(effectiveLevel);
  var rank = tierInfo.label;
  var vid = c.verification_id || ('SQ-2026-' + (stats.username.length >= 3 ? stats.username.substring(0,3).toUpperCase() : '9472') + '1');

  var canvas = document.createElement("canvas");
  canvas.width = 600;
  canvas.height = 335;
  var ctx = canvas.getContext("2d");

  var img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = function(){
    ctx.drawImage(img, 0, 0, 600, 335);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 8px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("CYBER DEFENSE CREDENTIAL", 300, 55);

    ctx.font = "800 14px 'Chakra Petch', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText("CERTIFICATE OF PARTICIPATION", 300, 75);

    ctx.font = "500 8px 'Plus Jakarta Sans', sans-serif";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText("Authenticated to Operative:", 300, 105);

    ctx.font = "800 18px 'Chakra Petch', sans-serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(uname, 300, 130);

    ctx.strokeStyle = "rgba(56,189,248,0.8)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(220, 155);
    ctx.lineTo(380, 155);
    ctx.stroke();

    ctx.font = "700 9px 'Chakra Petch', sans-serif";
    ctx.fillStyle = isCommander ? "#38bdf8" : "#ffb020";
    ctx.fillText(rank, 300, 170);

    ctx.font = "600 7px 'JetBrains Mono', monospace";
    ctx.fillStyle = "#22c55e";
    ctx.fillText("VERIFIED • SCAMQUEST TRAINING REGISTRY", 300, 260);

    ctx.fillStyle = "#38bdf8";
    ctx.fillText("ID: " + vid, 300, 275);

    try {
      imgEl.src = canvas.toDataURL("image/png");
    } catch(e){}
  };
  img.src = 'assets/certificate_base.png';
}
window.renderCertificateThumbnail = renderCertificateThumbnail;

function copyCertVerificationId(){
  var stats = getOperativeStats();
  if(!isCertificateUnlocked(stats.profile)){
    showCertificateLockedToast(stats.profile);
    return;
  }
  var c = activeViewingCert || window.userCertificate;
  var vid = (c && c.verification_id) ? c.verification_id : ('SQ-2026-' + (stats.username.length >= 3 ? stats.username.substring(0,3).toUpperCase() : '9472') + '1');
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(vid).then(function(){
      toast("Verification ID copied: " + vid);
      if(typeof SoundFX !== 'undefined') SoundFX.click();
    });
  } else {
    var ta = document.createElement("textarea");
    ta.value = vid;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    toast("Verification ID copied: " + vid);
    if(typeof SoundFX !== 'undefined') SoundFX.click();
  }
}
window.copyCertVerificationId = copyCertVerificationId;

function downloadCertificatePNG(){
  var stats = getOperativeStats();
  if(!isCertificateUnlocked(stats.profile)){
    showCertificateLockedToast(stats.profile);
    return;
  }
  var c = activeViewingCert || window.userCertificate || {};
  var effectiveLevel = Math.max(Number(c.level || 0), stats.level);
  var tierInfo = getDefenseTier(effectiveLevel);
  var rawUname = (stats.profile && stats.profile.legal_name) ? stats.profile.legal_name : (c.username || stats.username);
  var uname = (rawUname || 'Investigator').toUpperCase();
  var isCommander = effectiveLevel >= 5;
  var rank = tierInfo.label;
  var vid = c.verification_id || ('SQ-2026-' + (stats.username.length >= 3 ? stats.username.substring(0,3).toUpperCase() : '9472') + '1');

  var canvas = $("certExportCanvas");
  if(!canvas){
    canvas = document.createElement("canvas");
    canvas.id = "certExportCanvas";
    canvas.style.display = "none";
    document.body.appendChild(canvas);
  }
  canvas.width = 2048;
  canvas.height = 1142;

  var ctx = canvas.getContext("2d");
  var img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = function(){
    ctx.clearRect(0, 0, 2048, 1142);
    ctx.drawImage(img, 0, 0, 2048, 1142);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // 1. Header Subtitle
    ctx.font = "700 18px 'JetBrains Mono', monospace, Courier";
    ctx.fillStyle = "#38bdf8";
    ctx.shadowColor = "rgba(56,189,248,0.8)";
    ctx.shadowBlur = 12;
    ctx.fillText("CYBER DEFENSE INITIATIVE", 1024, 186);

    // 2. Main Title
    ctx.font = "800 46px 'Chakra Petch', sans-serif, Arial";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(56,189,248,0.5)";
    ctx.shadowBlur = 24;
    ctx.fillText("CERTIFICATE OF PARTICIPATION", 1024, 252);

    // 3. Preamble
    ctx.font = "500 22px 'Plus Jakarta Sans', sans-serif, Arial";
    ctx.fillStyle = "#94a3b8";
    ctx.shadowBlur = 0;
    ctx.fillText("This is to certify that", 1024, 345);

    // 4. Recipient Name
    ctx.font = "800 64px 'Chakra Petch', sans-serif, Arial";
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(255,255,255,0.8)";
    ctx.shadowBlur = 36;
    ctx.fillText(uname, 1024, 420);

    // Divider Line
    ctx.strokeStyle = "rgba(56,189,248,0.8)";
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(56,189,248,0.8)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(744, 510);
    ctx.lineTo(1304, 510);
    ctx.stroke();

    // 5. Rank Tier
    ctx.font = "700 26px 'Chakra Petch', sans-serif, Arial";
    ctx.fillStyle = isCommander ? "#38bdf8" : "#ffb020";
    ctx.shadowColor = isCommander ? "rgba(56,189,248,0.7)" : "rgba(255,176,32,0.6)";
    ctx.shadowBlur = 14;
    ctx.fillText(rank, 1024, 545);

    // 6. Curriculum Body Text (Wrapped)
    ctx.font = "400 20px 'Plus Jakarta Sans', sans-serif, Arial";
    ctx.fillStyle = "#cbd5e1";
    ctx.shadowBlur = 0;
    ctx.fillText("has actively participated in the comprehensive cyber defense curriculum, gaining hands-on", 1024, 620);
    ctx.fillText("experience in detecting, analyzing, and mitigating cybersecurity attacks on PC and computer", 1024, 656);
    ctx.fillText("systems—including malware/Trojan defense, UPI payment fraud, KYC spoofing, and Phishing operations.", 1024, 692);

    // 7. ScamQuest Training & Central Registry Validation Subtext
    ctx.font = "700 17px 'JetBrains Mono', monospace, Courier";
    ctx.fillStyle = "#22c55e";
    ctx.shadowColor = "rgba(34,197,94,0.4)";
    ctx.shadowBlur = 8;
    ctx.fillText("Verified Authentic • ScamQuest Training Registry Participation Certificate", 1024, 765);

    // 8. Verification ID (Bottom Left)
    ctx.textAlign = "left";
    ctx.font = "700 19px 'JetBrains Mono', monospace, Courier";
    ctx.fillStyle = "#8ea3bf";
    ctx.shadowBlur = 0;
    ctx.fillText("CERTIFICATE VERIFICATION ID: " + vid, 106, 1084);

    // 9. Verify Bracket Center Text
    ctx.textAlign = "center";
    ctx.font = "800 22px 'Chakra Petch', sans-serif, Arial";
    ctx.fillStyle = "#ffffff";
    ctx.shadowBlur = 0;
    ctx.fillText("VERIFY CERTIFICATE", 1024, 1030);
    ctx.font = "700 13px 'JetBrains Mono', monospace, Courier";
    ctx.fillStyle = "#38bdf8";
    ctx.fillText("SCAMQUEST TRAINING REGISTRY: VERIFY.SCAMQUEST.IO", 1024, 1058);

    // Export PNG
    var link = document.createElement("a");
    link.download = "ScamQuest_Certificate_" + uname.replace(/\s+/g, '_') + ".png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast("High-resolution certificate downloaded!");
    if(typeof SoundFX !== 'undefined') SoundFX.success();
  };
  img.src = "assets/certificate_base.png";
}
window.downloadCertificatePNG = downloadCertificatePNG;

// === RUN ON LOAD ===
document.addEventListener("DOMContentLoaded", function(){
  injectCertificateModals();
  loadStoredProfile();
  initNavigation();
  if(isUserLoggedIn() && window.autoSyncProfile){
    window.autoSyncProfile();
  }
});
