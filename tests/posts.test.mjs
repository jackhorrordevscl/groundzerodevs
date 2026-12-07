// Which feed entries the Instagram section shows. Run with `npm run test:posts`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { selectPosts } from '../src/data/posts.ts';

const post = (id, changes = {}) => ({
  id,
  caption: `Post ${id}\nSecond line`,
  permalink: `https://www.instagram.com/p/${id}/`,
  posted_at: '2026-12-07T18:00:06Z',
  images: [{ position: 0, width: 1440, height: 1440, webp: `post-${id}-0.webp`, avif: `post-${id}-0.avif` }],
  ...changes,
});
const links = (posts) => selectPosts({ version: 1, posts }).map((p) => p.permalink.split('/').at(-2));

test('a good post keeps what its card shows', () => {
  const [card] = selectPosts({ version: 1, posts: [post(1)] });
  assert.equal(card.caption, 'Post 1');
  assert.equal(card.postedAt.toISOString(), '2026-12-07T18:00:06.000Z');
  assert.deepEqual([card.webp, card.avif, card.count], ['post-1-0.webp', 'post-1-0.avif', 1]);
});

test('a bad post never hides the good ones', () => {
  const bad = [
    null,
    5,
    post(2, { posted_at: 'ayer' }),
    post(3, { posted_at: undefined }),
    post(4, { posted_at: null }),
    post(5, { permalink: 5 }),
    post(6, { permalink: 'https://www.instagram.com.evil.test/p/6/' }),
    post(7, { images: 'no' }),
    post(8, { images: [null] }),
    post(9, { images: [{ webp: '../health.php', width: 1, height: 1 }] }),
  ];
  assert.deepEqual(links([post(1), ...bad, post(10)]), ['1', '10']);
});

test('six good posts at most, counted after the bad ones are left out', () => {
  const bad = Array.from({ length: 6 }, () => null);
  const good = Array.from({ length: 8 }, (_, i) => post(i + 1));
  assert.deepEqual(links([...bad, ...good]), ['1', '2', '3', '4', '5', '6']);
});

test('anything but a version 1 list of posts shows nothing', () => {
  for (const feed of [null, 'html', {}, { version: 2, posts: [post(1)] }, { version: 1, posts: 'no' }]) {
    assert.deepEqual(selectPosts(feed), []);
  }
});

test('a missing caption or AVIF is not a bad post', () => {
  const images = [{ webp: 'post-1-0.webp', width: 10, height: 10 }];
  const [card] = selectPosts({ version: 1, posts: [post(1, { caption: null, images })] });
  assert.deepEqual([card.caption, card.avif], ['', null]);
});
