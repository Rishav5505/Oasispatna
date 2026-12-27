const test = require('node:test');
const assert = require('node:assert');
process.env.JWT_SECRET = process.env.JWT_SECRET || 'unit-test-secret';
const { signPath, plainPath, signDeep, unsignDeep, verify, isSafeName } = require('../utils/fileAccess');

const parts = (link) => link.split('/').slice(-3); // [signature, expiry, name]

test('a signed link verifies and turns back into the stored path', () => {
  const link = signPath('/uploads/a1.png');
  const [sig, exp, name] = parts(link);
  assert.ok(verify(name, exp, sig));
  assert.strictEqual(plainPath(link), '/uploads/a1.png');
});

test('another name, a later expiry or an old link is refused', () => {
  const [sig, exp, name] = parts(signPath('/uploads/a1.png'));
  assert.ok(!verify('other.png', exp, sig));
  assert.ok(!verify(name, String(Number(exp) + 1), sig));
  assert.ok(!verify(name, '1', sig));
});

test('nested values are signed and unsigned without loss', () => {
  const data = { list: [{ fileUrl: '/uploads/x.pdf', title: '/uploads/x.pdf' }] };
  const signed = signDeep(data);
  assert.notStrictEqual(signed.list[0].fileUrl, data.list[0].fileUrl);
  assert.strictEqual(signed.list[0].title, '/uploads/x.pdf');
  assert.strictEqual(unsignDeep(signed).list[0].fileUrl, '/uploads/x.pdf');
});

test('names that leave the folder are unsafe', () => {
  assert.ok(isSafeName('abc-1.png'));
  assert.ok(!isSafeName('../.env'));
  assert.ok(!isSafeName('a/b.png'));
});
