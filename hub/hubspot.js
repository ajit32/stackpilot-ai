/* HubSpot contact form and visitor tracking. The HubSpot script loads only after
   the visitor allows cookies or starts filling in the contact form. */
(function () {
  var HUB_ID = "248612758", KEY = "pn-cookies", loaded = false;
  var banner = document.getElementById("cookie-banner");
  var form = document.getElementById("lead-form"), status = document.getElementById("lead-status");
  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  function load(done) {
    if (loaded) { if (done) done(); return; }
    loaded = true;
    var s = document.createElement("script");
    s.id = "hs-script-loader"; s.async = true;
    s.src = "https://js-na2.hs-scripts.com/" + HUB_ID + ".js";
    s.onerror = function () { loaded = "failed"; };
    document.body.appendChild(s);
  }
  var choice = get();
  if (choice === "yes") load();
  else if (!choice && banner) banner.classList.remove("hidden");
  if (banner) banner.addEventListener("click", function (e) {
    var v = e.target.getAttribute("data-consent");
    if (!v) return;
    set(v); banner.classList.add("hidden");
    if (v === "yes") load();
  });
  if (!form) return;
  form.addEventListener("focusin", function () { load(); });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (loaded === "failed" || !loaded) {
      status.textContent = "Your message could not be sent. An ad blocker may be stopping the form. Please turn it off for this page and try again.";
      return;
    }
    status.textContent = "Thank you. Your message has been sent.";
    setTimeout(function () { form.reset(); }, 1500);
  });
})();
