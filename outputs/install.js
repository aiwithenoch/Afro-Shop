;(() => {
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone
  if (window === top) {
    let pending
    window.addEventListener('beforeinstallprompt', event => {
      event.preventDefault()
      pending = event
    })
    window.requestAfroInstall = async () => {
      if (!pending) return 'manual'
      const event = pending
      pending = null
      try {
        await event.prompt()
        return (await event.userChoice).outcome
      } catch { return 'manual' }
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(error => console.warn('Offline-Modus:', error))
    }
  }
  document.addEventListener('DOMContentLoaded', () => {
    if (!document.querySelector('header') || standalone) return
    let host = window
    try { if (parent.requestAfroInstall) host = parent } catch {}
    const key = 'afroshop-install-hidden'
    const banner = document.createElement('aside')
    banner.className = 'install'
    banner.innerHTML = '<div class="wrap flex"><img width="34" height="34" src="/icon-192.png" alt=""><strong>Afroshop als App</strong><button class="green">Installieren</button><button aria-label="Hinweis schließen">×</button></div>'
    translateLabels(banner)
    document.querySelector('header').after(banner)
    const retry = document.createElement('button')
    retry.className = 'install-again'
    retry.textContent = t('App installieren')
    document.querySelector('footer').append(retry)
    const hide = () => {
      banner.hidden = true
      try { sessionStorage.setItem(key, '1') } catch {}
    }
    try { banner.hidden = !!sessionStorage.getItem(key) } catch {}
    const installed = () => {
      hide()
      retry.remove()
      try { localStorage.setItem('afroshop-installed','1') } catch {}
    }
    try { if (localStorage.getItem('afroshop-installed')) banner.hidden = true } catch {}
    host.addEventListener('appinstalled', installed)
    host.addEventListener('beforeinstallprompt', () => {
      try { if (!sessionStorage.getItem(key)) banner.hidden = false } catch {}
    })
    async function install() {
      const result = await host.requestAfroInstall()
      if (result === 'accepted') return installed()
      if (result === 'dismissed') return hide()
      const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      const message = english ? (apple
        ? 'Open this page in Safari. Tap Share, then Add to Home Screen. Enable Open as Web App if shown, then tap Add.'
        : /Android/.test(navigator.userAgent)
        ? 'Open this page in Chrome. In the ⋮ menu, choose Add to Home screen or Install app and confirm.'
        : 'In Chrome or Edge, select the install icon in the address bar if available. In Safari on Mac, choose File, then Add to Dock.') : apple
        ? 'Öffne diese Seite in Safari. Tippe auf „Teilen“, dann auf „Zum Home-Bildschirm“ und „Hinzufügen“. Aktiviere „Als Web-App öffnen“, falls angezeigt.'
        : /Android/.test(navigator.userAgent)
        ? 'Öffne diese Seite in Chrome. Tippe im Menü ⋮ auf „Zum Startbildschirm hinzufügen“ oder „App installieren“ und bestätige die Auswahl.'
        : 'Öffne die Seite in Chrome oder Edge und wähle das Installationssymbol in der Adressleiste, falls verfügbar. In Safari auf dem Mac wähle „Ablage“ und „Zum Dock hinzufügen“.'
      const help = document.createElement('dialog')
      help.innerHTML = '<h2>Afroshop installieren</h2><p>'+message+'</p><form method="dialog"><button class="green full">Verstanden</button></form>'
      translateLabels(help)
      document.body.append(help)
      help.onclose = () => help.remove()
      help.showModal()
    }
    banner.querySelector('.green').onclick = retry.onclick = install
    banner.querySelector('button:last-child').onclick = hide
  })
})()
