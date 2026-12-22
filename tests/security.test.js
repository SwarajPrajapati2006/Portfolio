import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkClientKey, checkPublicFiles } from '../scripts/publicBuild.js'
import { httpsLink, youtubeEmbed, validateUpload } from '../src/security.js'

test('deployment accepts public keys only', () => {
    checkClientKey('sb_publishable_example')
    const legacyKey = role => 'header.' + Buffer.from(JSON.stringify({ role })).toString('base64url') + '.signature'
    checkClientKey(legacyKey('anon'))
    assert.throws(() => checkClientKey(legacyKey('service_role')))
    assert.throws(() => checkClientKey('sb_secret_example'))
    checkPublicFiles('public')
})

test('external links must use HTTPS without embedded credentials', () => {
    assert.equal(httpsLink('https://example.org/demo'), 'https://example.org/demo')
    for (const value of ['http://example.org', '//example.org', 'https://user@example.org', 'data:text/html,test', 'javascript:void(0)']) {
        assert.equal(httpsLink(value), '')
    }
})

test('video frames use only the privacy-enhanced YouTube origin and a video ID', () => {
    const url = 'https://www.youtube-nocookie.com/embed/KwExE6OuBHU'
    assert.equal(youtubeEmbed('https://youtu.be/KwExE6OuBHU?t=3'), url)
    assert.equal(youtubeEmbed(url), url)
    assert.equal(youtubeEmbed('https://youtube.com.example.org/embed/KwExE6OuBHU'), '')
    assert.equal(youtubeEmbed('https://www.youtube.com/watch?v=bad'), '')
})

test('uploads reject unsupported or mismatched content and restrict PDF locations', async () => {
    const pdf = new Blob(['%PDF-1.7'], {type: 'application/pdf'})
    assert.equal(await validateUpload(pdf, 'resume'), 'pdf')
    await assert.rejects(validateUpload(pdf, 'projects'))
    await assert.rejects(validateUpload(new Blob(['text'], {type: 'image/png'}), 'skills'))
    await assert.rejects(validateUpload(new Blob(['text'], {type: 'application/pdf'}), 'resume'))
    await assert.rejects(validateUpload({size: 10 * 1024 * 1024 + 1, type: 'image/jpeg'}, 'profile'))
})
