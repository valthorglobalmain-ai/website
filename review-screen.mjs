import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage()
for(const width of [1440,390,810,1200]){
await p.setViewportSize({width,height:960})
await p.goto('http://127.0.0.1:3240/',{timeout:80000})
await p.waitForTimeout(1400)
await p.screenshot({path:'review/check'+width+'.jpg',quality:90})
}
}finally{await b.close()}
