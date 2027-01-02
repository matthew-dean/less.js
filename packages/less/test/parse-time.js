// A name made of escapes is read in one pass. When an escape could be split in more than one way,
// each name here took seconds, and minutes with a few more escapes.
import assert from 'node:assert';
import less from '../lib/less-node/index.js';

const cases = [
    ['a media feature', 17, n => `@media (0\\00${'\u00a0\\00'.repeat(n)}) { a { x: 1 } }`],
    ['a container name', 28, n => `@container ${'\\00'.repeat(n)} x { a { x: 1 } }`],
    ['a mixin name', 25, n => `b { #${'\\0\\(\\00\\('.repeat(n)}#( { } }`],
    ['a class name', 28, n => `.${'\\00'.repeat(n)} { x: 1 }`]
];

const failures = [];
for (const [name, repeats, source] of cases) {
    const start = Date.now();
    await less.render(source(repeats)).catch(() => {});
    const time = Date.now() - start;
    if (time > 1000) failures.push(`${name} with ${repeats} escapes took ${time} ms`);
}
assert.deepEqual(failures, []);

// What an escape means is unchanged.
const css = async source => (await less.render(source)).css;
assert.equal(await css('.\\0000e9x(@a) { x: @a }\n.b { .\\0000e9x(1); }'), '.b {\n  x: 1;\n}\n');
assert.equal(await css('.a\\:b(@a) { x: @a }\n.b { .a\\:b(1); }'), '.b {\n  x: 1;\n}\n');
assert.equal(await css('@container st\\79 le(--a: b) { .a { b: c } }'), '@container st\\79 le(--a: b) {\n  .a {\n    b: c;\n  }\n}\n');

console.log('Parse time of names with escapes PASSED');
