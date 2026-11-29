import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import config from './vite.config.js'

const html = readFileSync(config.build.rollupOptions.input.presentation, 'utf8')
assert.match(html, /<title>Vibe Coding Workshop<\/title>/)
assert.equal((html.match(/<section class="slide\b/g) || []).length, 27)
// every demo button on slide 6 has a matching static template
for (const [, id] of html.matchAll(/data-demo="(\w+)"/g)) assert.match(html, new RegExp(`<template id="demo-${id}">`))
let middleware
config.plugins[0].configureServer({ middlewares: { use(fn) { middleware = fn } } })
for (const path of ['/presentation', '/admin', '/spin-wheels']) {
  let ended = false
  middleware({ url: path + '?test=1' }, {
    writeHead(status, headers) {
      assert.equal(status, 301)
      assert.equal(headers.Location, path + '/?test=1')
    },
    end() { ended = true },
  }, () => assert.fail('Expected redirect'))
  assert.ok(ended)
}
let continued = false
middleware({ url: '/presentation/' }, {}, () => { continued = true })
assert.ok(continued)
console.log('Presentation route checks passed')
