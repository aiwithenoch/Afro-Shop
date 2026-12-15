const $=s=>document.querySelector(s), modal=$('dialog')
const icon=n=>`<svg class="icon" aria-hidden="true"><use href="icons.svg#${n}"/></svg>`
document.querySelectorAll('i[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
const categories=['Alle','Obst & Gemüse','Lebensmittel','Fleisch & Fisch','Gewürze','Getränke','Beauty']
const symbols=['','🍌','🍚','🐟','🌶️','🧃','🧴']
const areas=['Berlin-Mitte','Berlin-Kreuzberg','Berlin-Neukölln','Berlin-Wedding','Berlin-Schöneberg']
const products=[
['Kochbananen','1 kg',349,1,'🍌'],['Okra','250 g',279,1,'🌿'],['Yamswurzel','1 kg',499,1,'🍠'],['Jasminreis','1 kg',399,2,'🍚'],['Rotes Palmöl','500 ml',599,2,'🫙'],['Gari','1 kg',450,2,'🥣'],['Tilapia, tiefgekühlt','500 g',699,3,'🐟'],['Hähnchenschenkel','1 kg',799,3,'🍗'],['Scotch Bonnet','100 g',229,4,'🌶️'],['Jollof-Gewürz','80 g',329,4,'🧂'],['Malzbier','330 ml',199,5,'🍺'],['Hibiskuslimonade','500 ml',299,5,'🌺'],['Sheabutter','200 g',890,6,'🧴'],['Schwarze Seife','100 g',490,6,'🧼'],['Arganöl','50 ml',990,6,'🧴'],['Berbere','100 g',390,4,'🌶️'],['Mango','1 Stück',249,1,'🥭'],['Erdnusspaste','350 g',429,2,'🥜']]
const shops=[
['Mama Africa',1,4.9,20,199,[0,3,6,8,4,5,10,12]],
['Tropical Fresh Market',2,4.8,25,249,[1,0,2,16,8,11]],
['Accra Food Store',3,4.7,30,0,[4,5,3,17,7,9,10]],
['Addis Gewürzhaus',0,4.9,15,199,[15,9,8,11]],
['Lagos Afro Market',4,4.6,35,299,[17,7,6,1,11,13]],
['Natura Shea',2,4.8,25,0,[12,13,14]]
].map(([name,area,rating,time,fee,items],id)=>({name,area,rating,time,fee,items,id}))
const money=c=>(c/100).toLocaleString(english?'en-IE':'de-DE',{style:'currency',currency:'EUR'})
const load=()=>JSON.parse(localStorage.getItem('afroshop-v1')||'null')||{area:0,saved:[],cart:{},orders:[]}
let state=load(), cat=0,sort=0,onlySaved=false,free=false,fast=false,current=0,pickup=false
const persist=()=>localStorage.setItem('afroshop-v1',JSON.stringify(state))
const quantity=()=>Object.values(state.cart).reduce((a,b)=>a+b,0)
const eta=s=>Math.max(10,s.time+(state.area===s.area?-5:state.area?5:0))
const timing=s=>eta(s)+'–'+(eta(s)+10)+(english?' min':' Min.')
const delivery=s=>s.fee?money(s.fee)+(english?' delivery':' Lieferung'):t('Kostenlose Lieferung')
const sorts=['Sortieren','Schnellste Lieferung','Beste Bewertung',t('Liefergebühr')]
const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss')
const matches=(s,p)=>normalize([s.name,areas[s.area],products[p][0],translations[products[p][0]],categories[products[p][3]],translations[categories[products[p][3]]]].join(' ')).includes(normalize($('#q').value.trim()))&&(!cat||products[p][3]===cat)
function render(){
 $('#where').textContent=areas[state.area]
 $('#count').textContent=quantity()
 $('#saved').classList.toggle('liked',onlySaved)
 $('#title').textContent=onlySaved?t('Meine Favoriten'):$('#q').value?t('Suchergebnisse'):t('Shops in deiner Nähe')
 $('#sorting').textContent=t(sorts[sort])
 for(const [key,on] of [['filters',free||fast],['sort',sort]]) document.querySelector('.tools [data-do='+key+']').classList.toggle('active',!!on)
 $('#cats').innerHTML=categories.map((name,i)=>`<button class="${cat===i?'on':''}" data-do="cat" data-id="${i}">${i?'<span>'+symbols[i]+'</span>':icon('grid-2x2')}${t(name)}</button>`).join('')
 const filtered=shops.filter(s=>(!onlySaved||state.saved.includes(s.id))&&(!free||!s.fee)&&(!fast||eta(s)<=20)&&s.items.some(p=>matches(s,p)))
 filtered.sort((a,b)=>[a.id-b.id,eta(a)-eta(b),b.rating-a.rating,a.fee-b.fee][sort])
 $('#grid').innerHTML=filtered.map(s=>{
 let liked=state.saved.includes(s.id)
 return `<article data-do="shop" data-id="${s.id}" tabindex="0" aria-label="${english?"Open "+s.name:s.name+" öffnen"}">
 <div class="photo"><img src="${s.id}.webp" alt="" loading="${s.id<3?'eager':'lazy'}">
 <button class="round ${liked?'liked':''}" data-do="heart" data-id="${s.id}" aria-label="${english?"Favorite "+s.name:s.name+" als Favorit"}" aria-pressed="${liked}">${icon('heart')}</button>
 <span class="time flex">${icon('clock')}${timing(s)}</span></div>
 <div class="flex name"><h3>${s.name}</h3><span class="rating flex">${icon('star')}${s.rating.toFixed(1).replace('.',english?'.':',')}</span></div>
 <div class="flex meta">${areas[s.area]} · ${icon('bike')}${delivery(s)}</div></article>`
 }).join('')||`<div class="empty">${onlySaved&&!state.saved.length?t('Tippe auf ein Herz, um einen Shop zu speichern.'):t('Keine passenden Shops gefunden.')}<button data-do="reset">${t("Alle Shops anzeigen")}</button></div>`
}
const btn=(action,label,id='',cls='green full')=>`<button class="${cls}" ${action==="add"||action==="minus" ? 'aria-label="'+t(products[id][0])+(english?(action==='add'?' +':' −'):action==="add"?" hinzufügen":" entfernen")+'"' : ""} data-do="${action}" data-id="${id}">${label}</button>`
function show(title,html,keep=false){
 const pos=modal.scrollTop
 modal.innerHTML='<div class="flex"><h2>'+title+'</h2><button class="round" data-do="close" aria-label="Schließen">'+icon('x')+'</button></div>'+html
 translateLabels(modal)
 if(!modal.open)modal.showModal()
 modal.scrollTop=keep?pos:0
}
function product(i,editable){
 const [name,size,price,,emoji]=products[i],n=state.cart[i]||0
 return `<div class="row"><span class="emoji">${emoji}</span><span>${t(name)}<small>${t(size)} · ${money(price)}</small></span>
 ${editable&&n?btn('minus',icon('minus'),i,'round')+n:''}${btn('add',icon('plus'),i,'round green')}</div>`
}
function shop(id,keep=false){
 current=id
 const s=shops[id],same=id===state.store
 const items=[...s.items].sort((a,b)=>Number(matches(s,b))-Number(matches(s,a)))
 show(s.name,`<img src="${id}.webp" alt=""><div class="meta">${areas[s.area]} · ${timing(s)} · ${delivery(s)}</div>`+items.map(i=>product(i,same)).join('')+(quantity()?btn('cart',t('Warenkorb ansehen')+' ('+quantity()+')'):'') ,keep)
}
const subtotal=()=>Object.entries(state.cart).reduce((sum,[i,n])=>sum+products[i][2]*n,0)
const total=()=>subtotal()+(pickup?0:shops[state.store].fee)
function summary(){
 return `<p>${t("Artikel")} · ${money(subtotal())}<br>${pickup?t('Abholung'):t('Liefergebühr')} · ${money(total()-subtotal())}</p><h3>${t("Gesamt")} · ${money(total())}</h3>`
}
function cart(keep=false){
 if(!quantity())return show('Warenkorb','<p>Dein Warenkorb ist leer.</p>'+btn('close','Weiter einkaufen'))
 current=state.store
 show('Warenkorb','<p>'+shops[current].name+'</p>'+Object.keys(state.cart).map(i=>product(i,true)).join('')+summary()+btn('checkout','Zur Kasse')+btn('shop','Weitere Produkte',current,'full'),keep)
}
function checkout(){
 show('Zur Kasse',`<p>${shops[state.store].name} · ${t("Demo ohne Zahlung oder Versand. Bitte nur Testdaten verwenden.")}</p><form id="order">
 <label>Bestellart<select id="mode"><option>Lieferung</option><option ${pickup?'selected':''}>Abholung</option></select></label>
 <label>Vorname<input required pattern=".*\\S.*" placeholder="Alex"></label>
 <div id="address"></div><div id="summary"></div><button class="green full">Testbestellung abschicken</button></form>`)
 $('#mode').onchange=()=>{
 pickup=!!$('#mode').selectedIndex
 $('#address').innerHTML=pickup?'<p>' + t('Abholung bei')+' '+shops[state.store].name+' · '+areas[shops[state.store].area]+'</p>':'<label>Straße und Hausnummer<input required pattern=".*[0-9].*" placeholder="Musterstraße 1"></label><label>' + t('PLZ')+' · '+areas[state.area]+'<input required inputmode="numeric" pattern="1[0-9]{4}" placeholder="10115"></label>'
 $('#summary').innerHTML=summary()
 translateLabels($('#address'))
 }
 $('#mode').onchange()
 $('#order').onsubmit=e=>{
 e.preventDefault()
 const receipt=shops[state.store].name+' · '+money(total())+' · '+(pickup?t('Abholung'):t('Lieferung'))
 state.orders.unshift({store:state.store,cents:total(),pickup,lines:{...state.cart},receipt,items:Object.keys(state.cart).map(i=>state.cart[i]+' × '+products[i][0]).join(', ')})
 state.cart={};pickup=false;persist();render()
 show('Testbestellung gespeichert','<p>'+receipt+'</p><p>Nur auf diesem Gerät gespeichert. Es wurde keine Bestellung übermittelt oder Zahlung ausgelöst.</p>'+btn('close','Weiter einkaufen'))
 }
}
function orderDetails(order){
 if(order.lines){
   const receipt=shops[order.store].name+' · '+money(order.cents)+' · '+t(order.pickup?'Abholung':'Lieferung')
   const items=Object.entries(order.lines).map(([i,n])=>n+' × '+t(products[i][0])).join(', ')
   return {receipt,items}
 }
 const receipt=order.receipt.replace(/Abholung|Lieferung/g,t).replace(/([0-9.]+,[0-9]{2})\s*€/,(_,v)=>money(Math.round(Number(v.replaceAll('.','').replace(',','.'))*100)))
 const items=products.reduce((str,[name])=>str.replaceAll(name,t(name)),order.items)
 return {receipt,items}
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-do]')
 if(!target)return
 const action=target.dataset.do,id=Number(target.dataset.id)
 switch(action){
 case 'close':return modal.close()
 case 'area':return show('Liefergebiet','<p>Wähle einen Berliner Stadtteil für die Demo.</p>'+areas.map((a,i)=>btn('choose',a,i,i===state.area?'green full':'full')).join(''))
 case 'choose':state.area=id;modal.close();break
 case 'profile':return show('Mein Konto','<p>' + t('Gast')+' · '+areas[state.area]+'</p><h3>Meine Testbestellungen</h3>'+(state.orders.map(orderDetails).map(o=>'<p>'+o.receipt+'<br><small>'+o.items+'</small></p>').join('')||'<p>Noch keine Bestellungen.</p>')+btn('area','Liefergebiet ändern'))
 case 'heart':state.saved=state.saved.includes(id)?state.saved.filter(x=>x!==id):[...state.saved,id];break
 case 'saved':onlySaved=!onlySaved;cat=0;free=fast=false;$('#q').value='';break
 case 'cat':cat=id;break
 case 'reset':cat=sort=0;onlySaved=free=fast=false;$('#q').value='';break
 case 'filters':return show('Filter',`<label><input id="free" type="checkbox" ${free?'checked':''}> Kostenlose Lieferung</label><label><input id="fast" type="checkbox" ${fast?'checked':''}> Lieferung bis 30 Min.</label>`+btn('apply','Anwenden')+btn('clear','Filter zurücksetzen','','full'))
 case 'apply':free=$('#free').checked;fast=$('#fast').checked;modal.close();break
 case 'clear':free=fast=false;modal.close();break
 case 'sort':return show('Sortieren nach',sorts.map((s,i)=>btn('orderBy',i?s:'Empfohlen',i,sort===i?'green full':'full')).join(''))
 case 'orderBy':sort=id;modal.close();break
 case 'shop':return shop(id)
 case 'cart':return cart()
 case 'checkout':return checkout()
 case 'replace':state.cart={};pickup=false
 case 'add':case 'minus':{
 if(quantity()&&current!==state.store)return show('Shop wechseln?','<p>' + t('Dein Warenkorb enthält Produkte von')+' '+shops[state.store].name+'. '+t('Beim Wechsel wird er geleert.')+'</p>'+btn('replace','Wechseln und hinzufügen',id)+btn('shop','Abbrechen',current,'full'))
 state.store=current
 state.cart[id]=(state.cart[id]||0)+(action==='minus'?-1:1)
 if(!state.cart[id])delete state.cart[id]
 if(!quantity())pickup=false
 persist();render()
 return (modal.querySelector('img')||action==='replace') ? shop(current,true) : cart(true)
 }
 }
 persist();render()
})
$('#q').oninput=render
$('#search').onsubmit=e=>{e.preventDefault();$('#q').blur();$('#results').scrollIntoView({behavior:'smooth'})}
$('#grid').onkeydown=e=>{if(e.target.matches('article')&&e.key==='Enter')e.target.click()}
modal.onclick=e=>{if(e.target===modal&&e.target.getBoundingClientRect().top>e.clientY)modal.close()}
render()
