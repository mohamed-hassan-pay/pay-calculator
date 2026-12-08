import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut, setPersistence, browserLocalPersistence } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";

var CFG = {
  apiKey: "AIzaSyA_SKVgguYusaQo1k4lL0O0ALj98kjYSl0",
  authDomain: "pay-calculator-mh.firebaseapp.com",
  projectId: "pay-calculator-mh",
  appId: "1:663052626589:web:40bf00288c7686014c4274"
};

var gate = document.getElementById("gate");
var btn = document.getElementById("gbtn");
var msg = document.getElementById("gmsg");
var acct = document.getElementById("acct");
var mail = document.getElementById("acctmail");
var out = document.getElementById("out");
var booted = false, busy = false;

function say(t) { if (msg) { msg.textContent = t; msg.hidden = !t; } }

function boot() {
  if (booted) return;
  booted = true;
  var s = document.createElement("script");
  s.src = "app.js";
  document.body.appendChild(s);
}

var app, auth;
try {
  app = initializeApp(CFG);
  auth = getAuth(app);
  window.__gateReady = true;
} catch (e) {
  say("مش قادر أحمّل تسجيل الدخول. اتأكد من النت وجرّب تاني.");
}

if (auth) {
  setPersistence(auth, browserLocalPersistence).catch(function () { });
  getRedirectResult(auth).catch(function (e) {
    var c = (e && e.code) || "";
    if (c === "auth/unauthorized-domain") say("الدومين مش متسجل في Firebase.");
    else if (c) say("حصلت مشكلة في تسجيل الدخول. جرّب تاني.");
  });
  onAuthStateChanged(auth, function (u) {
    if (u) {
      mail.textContent = u.email || "";
      acct.hidden = false;
      gate.hidden = true;
      boot();
    } else {
      acct.hidden = true;
      gate.hidden = false;
    }
  });

  btn.addEventListener("click", function () {
    if (busy) return;
    busy = true; btn.disabled = true; say("");
    signInWithRedirect(auth, new GoogleAuthProvider()).catch(function () {
      say("مش قادر أفتح تسجيل الدخول. جرّب تاني.");
      busy = false; btn.disabled = false;
    });
  });

  out.addEventListener("click", function () {
    signOut(auth).then(function () { location.reload(); }, function () { location.reload(); });
  });
}
