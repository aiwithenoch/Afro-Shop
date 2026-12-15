const {chromium}=require('playwright'),assert=require('node:assert')
;(async()=>{
const b=await chromium.launch()
try {
 const ctx=await b.newContext({viewport:{width:390,height:844}})
 const page=await ctx.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(15000)
 const base=process.argv[2]||'http://127.0.0.1:4173/mobile.html'
 await page.goto(base)
 const shop=page
 await shop.locator('.install .green').waitFor()
 await page.screenshot({path:'work/install.png'})
 const cdp=await ctx.newCDPSession(page)
 const manifest=await cdp.send('Page.getAppManifest')
 assert.equal(manifest.errors.length,0)
 const start=new URL(JSON.parse(manifest.data).start_url,base).href
 await page.waitForFunction(()=>navigator.serviceWorker.controller)
 assert.deepEqual((await cdp.send('Page.getInstallabilityErrors')).installabilityErrors,[])
 await shop.locator('.install .green').click()
 if(await shop.locator('dialog[open]').count())await shop.locator('dialog[open] button').click()
 if(await shop.locator('.install').isVisible())await shop.locator('.install button:last-child').click()
 await page.reload()
 await shop.locator('article').first().waitFor()
 assert(!await shop.locator('.install').isVisible())
 await ctx.setOffline(true)
 await page.reload()
 await shop.locator('article').first().waitFor()
 await page.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}))
 await page.goto(start)
 await page.locator('article').first().waitFor()
 assert(!await page.locator('.install').count())
 assert(await page.locator('.basket').evaluate(el=>el.naturalWidth>0))
 assert.deepEqual(errors,[])
 console.log(base,'offline storefront, standalone and install banner passed')
}finally{await b.close()}
})()
