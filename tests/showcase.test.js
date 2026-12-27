import { test } from 'node:test'
import assert from 'node:assert/strict'
import { showcaseProjects, setShowcase } from '../src/showcase.js'

const projects = [
    { id: 'a', device: 'phone', tags: ['React'] },
    { id: 'b' },
    { id: 'c' },
    { id: 'd', image: 'project:bentley-clone' },
]
const order = list => showcaseProjects(list).map(project => project.id)

test('automatic showcase keeps the original lead and works with short or empty galleries', () => {
    assert.deepEqual(order(projects), ['d', 'a', 'b'])
    assert.deepEqual(order(projects.slice(0, 2)), ['a', 'b'])
    assert.deepEqual(order([]), [])
})

test('pinning projects preserves gallery order, metadata and the source array', () => {
    const pinned = setShowcase(projects, ['c', 'a'])
    assert.deepEqual(order(pinned), ['c', 'a'])
    assert.deepEqual(order([{id:'new'}, ...pinned]), ['c', 'a'])
    assert.deepEqual(pinned[0], { ...projects[0], showcasePosition: 2 })
    assert.deepEqual(order(projects), ['d', 'a', 'b'])
    assert.deepEqual(setShowcase(pinned, null), projects)
})

test('removing all pinned projects falls back to available projects', () => {
    const pinned = setShowcase(projects, ['c', 'd'])
    assert.deepEqual(order(pinned.slice(0, 3)), ['c'])
    assert.deepEqual(order(pinned.slice(0, 2)), ['a', 'b'])
})

test('empty, duplicate, unknown and oversized selections cannot be published', () => {
    for (const ids of [[], ['a','a'], ['missing'], ['a','b','c','d']]) {
        assert.throws(() => setShowcase(projects, ids))
    }
})
