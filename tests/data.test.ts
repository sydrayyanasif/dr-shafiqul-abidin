import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {citations} from '../src/cite'
import type {Publication} from '../src/models'
const papers:Publication[]=JSON.parse(readFileSync('data/papers.json','utf8'))
const pages=readdirSync('dist').filter(n=>n.endsWith('.html'))
test('bibliography has unique titles, years, bylines and identifiers',()=>{
assert.equal(new Set(papers.map(p=>p.doi.toLowerCase())).size,papers.length)
assert.equal(new Set(papers.map(p=>[p.title.toLowerCase(),p.year,p.authors.join()].join())).size,papers.length)
for(const p of papers){
assert.match(p.doi,/^10\.\d{4,9}\//)
assert.match(p.authors.join(' '),/Abidin/i)
assert.match(p.source,/^https:\/\//)
assert.doesNotMatch(p.title,/retracted|withdrawn/i)
}
})
test('citation generator preserves identifiers and author order',()=>{
const p=papers.find(x=>x.title.startsWith('VertiDaX'))!
const c=citations(p)
assert.match(c.bib,/Waseem.*Abidin/)
assert.ok(c.ris.includes(p.doi))
assert.equal(c.texts.length,4)
})
test('links, metadata, privacy and page structure',()=>{
for(const name of pages){
const html=readFileSync('dist/'+name,'utf8')
assert.equal(html.match(/<h1>/g)?.length,1)
assert.doesNotMatch(html,/@gmail\.com|@yahoo|tel:|undefined|\[object Object\]/)
for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
if(name==="404.html" && url===new URL((process.env.SITE_URL || "http://localhost:4173").replace(/\/$/,"")+"/").pathname)continue
if(/^(https?:|mailto:|#)/.test(url))continue
assert.ok(existsSync('dist/'+url.split('?')[0]),name+' '+url)
}
JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0])
}
assert.equal(readdirSync('dist').filter(n=>n.endsWith('.pdf')).length,1)
})
test('one detail page and two exports per publication',()=>{
for(const extension of ['.html','.bib','.ris'])assert.equal(readdirSync('dist').filter(n=>n.startsWith('work-')&&n.endsWith(extension)).length,papers.length)
})

test('nested missing routes resolve to the project base',()=>{
 const html=readFileSync('dist/404.html','utf8')
 const base=html.match(/<base href="([^"]+)"/)?.[1]
 assert.ok(base)
 const origin=new URL((process.env.SITE_URL || 'http://localhost:4173').replace(/\/$/,'')+'/')
 const nested=new URL('missing/nested/',origin)
 for(const item of ['index.html','site.css','app.js']){
   assert.ok(html.includes('"'+item+'"'))
   assert.equal(new URL(item,new URL(base,nested)).href,new URL(item,origin).href)
 }
})
