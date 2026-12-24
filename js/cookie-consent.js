(function () {
  'use strict';
  var STORAGE_KEY = 'smwa_cookie_consent_v1';
  var MEASUREMENT_ID = 'G-65TVHBEWNF';
  var analyticsLoaded = false;
  var disableKey = 'ga-disable-' + MEASUREMENT_ID;
  window[disableKey] = true;

  function getChoice() {
    try { return localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function setChoice(value) {
    try { localStorage.setItem(STORAGE_KEY, value); } catch (e) {}
  }
  function clearAnalyticsCookies() {
    document.cookie.split(';').forEach(function (item) {
      var name = item.split('=')[0].trim();
      if (name === '_ga' || name.indexOf('_ga_') === 0) {
        ['', '; Domain=' + location.hostname, '; Domain=.smwebadmin.com'].forEach(function (domain) {
          document.cookie = name + '=; Max-Age=0; Path=/' + domain + '; SameSite=Lax';
        });
      }
    });
  }
  function startAnalytics() {
    if (analyticsLoaded || location.protocol !== 'https:' ||
        !/^(www\.)?smwebadmin\.com$/.test(location.hostname)) return;
    analyticsLoaded = true;
    window[disableKey] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID, {
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + MEASUREMENT_ID;
    document.head.appendChild(script);
  }
  function stopAnalytics() {
    window[disableKey] = true;
    clearAnalyticsCookies();
    if (analyticsLoaded) location.reload();
  }
  document.addEventListener('DOMContentLoaded', function () {
    var banner = document.getElementById('cookie-banner');
    if (!banner) return;
    var accept = banner.querySelector('[data-cookie-action="accept"]');
    var reject = banner.querySelector('[data-cookie-action="reject"]');
    function show() { banner.hidden = false; }
    function hide() { banner.hidden = true; }
    accept.addEventListener('click', function () {
      setChoice('accepted'); hide(); startAnalytics();
    });
    reject.addEventListener('click', function () {
      setChoice('rejected'); hide(); stopAnalytics();
    });
    document.querySelectorAll('[data-cookie-action="settings"]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        event.preventDefault(); show(); reject.focus();
      });
    });
    window.addEventListener('storage', function (event) {
      if (event.key === STORAGE_KEY && event.newValue !== 'accepted') stopAnalytics();
    });
    var choice = getChoice();
    if (choice === 'accepted') { hide(); startAnalytics(); }
    else {
      clearAnalyticsCookies();
      if (choice === 'rejected') hide(); else show();
    }
  });
})();
