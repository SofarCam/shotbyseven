// Sends real-sounding visitor messages through the chat's matcher and scores it.
// Run: node scripts/test-chat.mjs
import { readFileSync } from 'node:fs'
import { detectIntent } from '../src/utils/chatIntent.js'

const tests = JSON.parse(readFileSync(new URL('./chat-tests.json', import.meta.url)))
let passed = 0
for (const [message, expected] of tests) {
  const got = detectIntent(message)
  if (got === expected) passed++
  else console.log(`FAIL | ${message} | wanted ${expected}, got ${got}`)
}
console.log(`${passed} of ${tests.length} passed`)
process.exit(passed === tests.length ? 0 : 1)
