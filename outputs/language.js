const language = localStorage.getItem('afroshop-language') === 'en' ? 'en' : 'de'
const english = language === 'en'
document.documentElement.lang = language
const translations = {
 'Afroshop – Afrikanische Shops in deiner Nähe':'Afroshop – African shops near you',
 'Afroshop · Smartphone-Vorschau':'Afroshop · Mobile preview',
 'Sprache':'Language','Favoriten':'Favorites','Warenkorb':'Cart','Mein Konto':'My account',
 'Afrikas Vielfalt.':'Taste Africa.', 'Direkt zu dir':'At your door',
 'Entdecke afrikanische Shops in deiner Nähe.':'Discover African shops near you.',
 'Shops oder Produkte suchen':'Search shops or products','Suchen':'Search',
 'Shops in deiner Nähe':'Shops near you','Sortieren':'Sort','Filter':'Filters',
 'Afroshop · Berlin · Demo mit Beispielshops und Testbestellungen':'Afroshop · Berlin · Demo shops and test orders',
 'Alle':'All','Obst & Gemüse':'Fruit & vegetables','Lebensmittel':'Groceries','Fleisch & Fisch':'Meat & fish','Gewürze':'Spices','Getränke':'Drinks',
 'Kochbananen':'Plantains','Yamswurzel':'Yam','Jasminreis':'Jasmine rice','Rotes Palmöl':'Red palm oil','Tilapia, tiefgekühlt':'Frozen tilapia','Hähnchenschenkel':'Chicken legs','Jollof-Gewürz':'Jollof seasoning','Malzbier':'Malt drink','Hibiskuslimonade':'Hibiscus lemonade','Sheabutter':'Shea butter','Schwarze Seife':'Black soap','Arganöl':'Argan oil','Erdnusspaste':'Peanut paste','1 Stück':'1 piece',
 'Schnellste Lieferung':'Fastest delivery','Beste Bewertung':'Top rated','Liefergebühr':'Delivery fee',
 'Kostenlose Lieferung':'Free delivery','Lieferung':'Delivery','Abholung':'Pickup',
 'Meine Favoriten':'My favorites','Suchergebnisse':'Search results',
 'Tippe auf ein Herz, um einen Shop zu speichern.':'Tap a heart to save a shop.',
 'Keine passenden Shops gefunden.':'No matching shops found.','Alle Shops anzeigen':'Show all shops',
 'Schließen':'Close','Warenkorb ansehen':'View cart','Artikel':'Items','Gesamt':'Total',
 'Dein Warenkorb ist leer.':'Your cart is empty.','Weiter einkaufen':'Continue shopping',
 'Zur Kasse':'Checkout','Weitere Produkte':'More products',
 'Demo ohne Zahlung oder Versand. Bitte nur Testdaten verwenden.':'Demo only. No payment or shipping. Please use sample details.',
 'Bestellart':'Order type','Vorname':'First name','Testbestellung abschicken':'Place test order',
 'Abholung bei':'Pickup at','Straße und Hausnummer':'Street and house number','PLZ':'Postal code',
 'Testbestellung gespeichert':'Test order saved',
 'Nur auf diesem Gerät gespeichert. Es wurde keine Bestellung übermittelt oder Zahlung ausgelöst.':'Saved on this device only. No order was sent and no payment was taken.',
 'Liefergebiet':'Delivery area','Wähle einen Berliner Stadtteil für die Demo.':'Choose a Berlin district for the demo.',
 'Gast':'Guest','Meine Testbestellungen':'My test orders','Noch keine Bestellungen.':'No orders yet.',
 'Liefergebiet ändern':'Change delivery area','Lieferung bis 30 Min.':'Delivery within 30 minutes',
 'Anwenden':'Apply','Filter zurücksetzen':'Reset filters','Sortieren nach':'Sort by','Empfohlen':'Recommended',
 'Shop wechseln?':'Switch shops?','Dein Warenkorb enthält Produkte von':'Your cart contains items from',
 'Beim Wechsel wird er geleert.':'Switching shops will clear your cart.',
 'Wechseln und hinzufügen':'Switch and add','Abbrechen':'Cancel',
 'Afroshop als App':'Get the Afroshop app','Installieren':'Install','Hinweis schließen':'Dismiss',
 'App installieren':'Install app','Afroshop installieren':'Install Afroshop','Verstanden':'Got it'
}
const t = text => english ? translations[text] ?? text : text
function translateLabels(root) {
  if (!english) return
  const nodes = document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  while (nodes.nextNode()) {
    const node = nodes.currentNode
    const key = node.data.trim()
    if (key && t(key) !== key) node.data = node.data.replace(key,t(key))
  }
  for (const prop of ['aria-label','placeholder']) {
    root.querySelectorAll('['+prop+']').forEach(el=>el.setAttribute(prop,t(el.getAttribute(prop))))
  }
}
document.addEventListener('DOMContentLoaded',()=>{
  document.title = t(document.title)
  const select = document.querySelector('#language')
  if (!select) return
  select.value = language
  select.onchange = () => {
    localStorage.setItem('afroshop-language',select.value)
    location.reload()
  }
  translateLabels(document.body)
})
window.addEventListener('storage', event=>{
  if(event.key==='afroshop-language' && document.querySelector('iframe')){
    document.documentElement.lang=event.newValue
    document.title=event.newValue==='en' ? translations['Afroshop · Smartphone-Vorschau'] : 'Afroshop · Smartphone-Vorschau'
  }
})
// A returning visitor can briefly receive v1 scripts alongside the new HTML.
if (window===top && navigator.serviceWorker?.controller) {
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    const doc = document.querySelector('iframe')?.contentDocument || document
    if (doc.querySelector('#language') && !doc.querySelector('dialog[open]') &&
        doc.defaultView.getComputedStyle(doc.querySelector('.languages')).position !== 'relative') {
      location.reload()
    }
  },{once:true})
}
