import { test } from 'node:test'
import assert from 'node:assert/strict'
import { latestApk } from './release.js'

const release = (tag, more, ...names) => ({ draft: false, prerelease: false, ...more, assets: names.map((name) => ({ name, state: 'uploaded', browser_download_url: `${tag}/${name}` })) })

test('latestApk: newest published release that has an APK', () => {
  assert.equal(latestApk([release('v3', {}), release('v2', {}, 'notes.txt', 'a.apk'), release('v1', {}, 'a.apk')]), 'v2/a.apk')
  assert.equal(latestApk([release('v2', { prerelease: true }, 'a.apk'), release('v1', {}, 'a.apk')]), 'v1/a.apk')
  assert.equal(latestApk([release('v1', {})]), null)
  assert.equal(latestApk([]), null)
})
