const {chromium}=require('playwright'),assert=require('assert')
;(async()=>{
const b=await chromium.launch()
try{
const p=await b.newPage(),err=[]
p.on('pageerror',e=>err.push(e.message))
await p.goto('http://127.0.0.1:4173/')
p.setDefaultTimeout(2200)
for(const width of [1440,390,320,768,1024]){
await p.setViewportSize({width,height:900})
await p.screenshot({path:'work/'+width+'.png'})
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
}
const click=s=>p.locator(s).first().click(), act=n=>click('[data-do="'+n+'"]')
await act('heart');await act('saved');assert.equal(await p.locator('article').count(),1);await act('saved')
await p.fill('#q','Tilapia');assert.equal(await p.locator('article').count(),2)
await p.fill('#q','');await act('shop');await act('add');await act('add')
await p.reload();await act('cart');assert((await p.innerText('dialog')).includes('8,97'))
await act('minus');await act('checkout');await p.selectOption('#mode',{index:1});assert((await p.innerText('#summary')).includes('3,49'))
await p.fill('#order input','Demo');await click('#order button');await act('close');await act('profile')
assert((await p.innerText('dialog')).includes('Kochbananen'));await act('close')
await act('filters');await click('#free');await act('apply');assert.equal(await p.locator('article').count(),2)
await p.setViewportSize({width:390,height:844})
await act('filters');await act('clear');await act('area');await click('[data-do=choose][data-id="1"]')
await act('sort');await click('[data-do=orderBy][data-id="1"]')
await click('article[data-id="0"]');await act('add');await act('close')
await click('article[data-id="1"]');await act('add');await act('replace');await click('dialog [data-do=cart]');await act('checkout')
await p.fill('#order input','Test');await p.fill('#address input:first-of-type >> nth=0','Testweg 4');await p.fill('input[inputmode=numeric]','10999');await click('#order button')
assert((await p.innerText('dialog')).includes('5,28'))
assert.deepEqual(err,[]);console.log('passed')
}finally{await b.close()}
})()
