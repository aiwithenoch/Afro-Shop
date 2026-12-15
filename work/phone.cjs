const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch()
try{
const p=await b.newPage()
p.setDefaultTimeout(3000)
await p.goto('http://127.0.0.1:4173/mobile.html')
for(const [width,height] of [[320,568],[1440,900],[540,740]]){
await p.setViewportSize({width,height})
await p.waitForFunction(()=>{const r=document.querySelector(".phone").getBoundingClientRect();return r.left>0&&r.top>0&&r.right<innerWidth&&r.bottom<innerHeight})
const box=await p.locator('.phone').boundingBox()
assert(box.x>0&&box.y>0&&box.x+box.width<width&&box.y+box.height<height)
}
await p.screenshot({path:'work/mobile.png'})
const f=p.frameLocator('iframe')
await f.locator('article').first().click()
await f.locator('[data-do=add]').first().click()
await f.locator('dialog [data-do=cart]').click()
await f.locator('[data-do=checkout]').click()
await f.locator('#mode').selectOption({index:1})
await f.locator('#order input').fill('Alex')
await f.locator('#order button').click()
assert((await f.locator('dialog').innerText()).includes('Testbestellung gespeichert'))
console.log('phone fit and checkout passed')
}finally{await b.close()}
})()
