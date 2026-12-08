import { initializeApp } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.8.0/firebase-auth.js";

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
var busy = false;

function say(t) { if (msg) { msg.textContent = t; msg.hidden = !t; } }

function openApp() { gate.hidden = true; }

var app, auth;
try {
  app = initializeApp(CFG);
  auth = getAuth(app);
  window.__gateReady = true;
} catch (e) {
  window.__authResolved = true;
  var g = document.getElementById("gate");
  if (g) g.hidden = true;
}

if (auth) {
  getRedirectResult(auth).catch(function (e) {
    var c = (e && e.code) || "";
    if (c) openApp();
  });
  onAuthStateChanged(auth, function (u) {
    window.__authResolved = true;
    if (u) {
      mail.textContent = u.email || "";
      acct.hidden = false;
      openApp();
    } else {
      acct.hidden = true;
      gate.hidden = false;
    }
  }, function () {
    window.__authResolved = true;
    openApp();
  });

  btn.addEventListener("click", function () {
    if (busy) return;
    busy = true; btn.disabled = true; say("");
    signInWithRedirect(auth, new GoogleAuthProvider()).catch(function () {
      openApp();
    });
  });

  out.addEventListener("click", function () {
    signOut(auth).then(function () { location.reload(); }, function () { location.reload(); });
  });
}
