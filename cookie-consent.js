/* ==========================================================================
   CONSENSO COOKIE (condiviso da tutte le pagine)

   - Finché l'utente non accetta, i contenuti di terze parti NON vengono caricati:
     gli iframe hanno l'indirizzo in data-consent-src (non in src), quindi il browser
     non contatta Google e Google non può impostare cookie.
   - "Accetta" (banner o pulsante sopra la mappa) carica gli iframe e ricorda la scelta.
   - "Rifiuta" chiude il banner e ricorda la scelta: la mappa resta bloccata.
   - Un link con data-cookie-preferences (nel footer) riapre il banner per cambiare idea.

   La scelta è salvata in localStorage con chiave "lanternaCookieConsent"
   (valori: "accepted" | "rejected").
   ========================================================================== */
(function () {
    var KEY = 'lanternaCookieConsent';
    var banner = document.getElementById('cookieBanner');

    function readConsent() {
        try {
            return localStorage.getItem(KEY);
        } catch (e) {
            return null;
        }
    }

    function saveConsent(value) {
        try {
            localStorage.setItem(KEY, value);
        } catch (e) {
            /* localStorage non disponibile: la scelta vale solo per questa visita */
        }
    }

    function showBanner() {
        if (banner) banner.classList.add('cookie-banner-show');
    }

    function hideBanner() {
        if (banner) banner.classList.remove('cookie-banner-show');
    }

    function loadThirdPartyContent() {
        document.querySelectorAll('iframe[data-consent-src]').forEach(function (frame) {
            if (!frame.getAttribute('src')) {
                frame.setAttribute('src', frame.getAttribute('data-consent-src'));
            }
        });
        document.querySelectorAll('[data-consent-placeholder]').forEach(function (placeholder) {
            placeholder.hidden = true;
        });
    }

    var consentGiven = readConsent() === 'accepted';
    var choiceMade = false;

    function accept() {
        saveConsent('accepted');
        consentGiven = true;
        choiceMade = true;
        hideBanner();
        loadThirdPartyContent();
    }

    function reject() {
        var wasAccepted = consentGiven;
        saveConsent('rejected');
        consentGiven = false;
        choiceMade = true;
        hideBanner();
        // Se la mappa era già caricata, ricarico la pagina per rimuoverla davvero
        if (wasAccepted && document.querySelector('iframe[data-consent-src][src]')) {
            window.location.reload();
        }
    }

    document.querySelectorAll('#cookieAcceptBtn, [data-cookie-accept]').forEach(function (btn) {
        btn.addEventListener('click', accept);
    });

    var rejectBtn = document.getElementById('cookieRejectBtn');
    if (rejectBtn) rejectBtn.addEventListener('click', reject);

    document.querySelectorAll('[data-cookie-preferences]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            showBanner();
        });
    });

    var consent = readConsent();
    if (consent === 'accepted') {
        loadThirdPartyContent();
    } else if (consent !== 'rejected') {
        // Il banner compare con un leggero ritardo, ma solo se nel frattempo non è già stata fatta una scelta
        window.setTimeout(function () {
            if (!choiceMade) showBanner();
        }, 400);
    }
})();
