const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch()
try{
const p=await b.newPage()
p.setDefaultTimeout(15000)
await p.goto(process.argv[2]||'http://127.0.0.1:4173/mobile.html')
await p.waitForFunction(()=>navigator.serviceWorker.controller)
assert.equal(await p.locator('iframe,.phone,.island').count(),0)
for(const [width,height] of [[320,568],[375,812],[430,932],[768,1024],[1440,900],[390,844]]){
 await p.setViewportSize({width,height})
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 const box=await p.locator('main').boundingBox()
 assert(box.width>=Math.min(width*.89,1179))
}
await p.context().setOffline(true)
await p.reload()
await p.screenshot({path:'work/mobile.png'})
const f=p
await f.locator('article').first().click()
await f.locator('[data-do=add]').first().click()
await f.locator('dialog [data-do=cart]').click()
await f.locator('[data-do=checkout]').click()
await f.locator('#mode').selectOption({index:1})
await f.locator('#order input').fill('Alex')
await f.locator('#order button').click()
assert((await f.locator('dialog').innerText()).includes('Testbestellung gespeichert'))
console.log('responsive layout and offline checkout passed')
}finally{await b.close()}
})()
