import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeNextStats,
  detectDeviceType,
  formatDownloadCount,
  normalizeDownloadUrl,
  parseReleaseNotes,
  sanitizeUrl,
  validateGameInfo,
  validateScreenshotInput,
} from './validation';
import { DEFAULT_GAME_INFO } from '../types/game';

test('computeNextStats increments from 0 -> 1 -> 2 accurately across devices', () => {
  const start = {
    totalDownloads: 0,
    mobileDownloads: 0,
    pcDownloads: 0,
    todayDownloads: 0,
    todayDate: '2026-12-31',
  };

  const afterPc = computeNextStats(start, 'pc', '2026-12-31');
  assert.equal(afterPc.totalDownloads, 1);
  assert.equal(afterPc.pcDownloads, 1);
  assert.equal(afterPc.mobileDownloads, 0);
  assert.equal(afterPc.todayDownloads, 1);

  const afterMobile = computeNextStats(afterPc, 'mobile', '2026-12-31');
  assert.equal(afterMobile.totalDownloads, 2);
  assert.equal(afterMobile.pcDownloads, 1);
  assert.equal(afterMobile.mobileDownloads, 1);
  assert.equal(afterMobile.todayDownloads, 2);
});

test('computeNextStats resets todayDownloads on a new UTC date', () => {
  const yesterday = {
    totalDownloads: 10,
    mobileDownloads: 4,
    pcDownloads: 6,
    todayDownloads: 5,
    todayDate: '2026-12-30',
  };

  const nextDay = computeNextStats(yesterday, 'mobile', '2026-12-31');
  assert.equal(nextDay.totalDownloads, 11);
  assert.equal(nextDay.mobileDownloads, 5);
  assert.equal(nextDay.pcDownloads, 6);
  assert.equal(nextDay.todayDownloads, 1);
  assert.equal(nextDay.todayDate, '2026-12-31');
});

test('detectDeviceType classifies mobile and desktop user agents', () => {
  assert.equal(detectDeviceType('Mozilla/5.0 (Linux; Android 14; Pixel 8) Mobile'), 'mobile');
  assert.equal(detectDeviceType('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'), 'mobile');
  assert.equal(detectDeviceType('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0'), 'pc');
});

test('sanitizeUrl permits safe HTTP/HTTPS and relative asset paths, blocks dangerous schemes', () => {
  assert.equal(sanitizeUrl('https://drive.google.com/file/d/abc/view'), 'https://drive.google.com/file/d/abc/view');
  assert.equal(sanitizeUrl('/images/hero-bg.jpg'), '/images/hero-bg.jpg');
  assert.equal(sanitizeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeUrl('//evil.example/payload.js'), '');
  assert.equal(sanitizeUrl('data:text/html,<script>alert(1)</script>'), '');
});

test('validateGameInfo accepts defaults and rejects invalid versions or URLs', () => {
  assert.equal(validateGameInfo(DEFAULT_GAME_INFO).valid, true);
  assert.equal(validateGameInfo({ ...DEFAULT_GAME_INFO, version: 'bad version!' }).valid, false);
  assert.equal(validateGameInfo({ ...DEFAULT_GAME_INFO, downloadUrl: 'javascript:void(0)' }).valid, false);
  assert.equal(validateGameInfo({ ...DEFAULT_GAME_INFO, titleAr: 'أ' }).valid, false);
});

test('validateScreenshotInput validates titles, categories, and safe image URLs', () => {
  assert.equal(
    validateScreenshotInput({
      titleAr: 'المدرج الرئيسي',
      captionAr: 'لقطة خارجية',
      imageUrl: 'https://example.com/shot.jpg',
      category: 'exterior',
    }).valid,
    true
  );
  assert.equal(
    validateScreenshotInput({
      titleAr: 'ص',
      imageUrl: 'https://example.com/shot.jpg',
      category: 'exterior',
    }).valid,
    false
  );
  assert.equal(
    validateScreenshotInput({
      titleAr: 'اختبار',
      imageUrl: 'javascript:alert(1)',
      category: 'interior',
    }).valid,
    false
  );
});

test('formatDownloadCount and parseReleaseNotes handle edge cases cleanly', () => {
  assert.equal(formatDownloadCount(0), '0');
  assert.equal(formatDownloadCount(1250), '1,250');
  assert.equal(formatDownloadCount(-3), '0');
  assert.deepEqual(parseReleaseNotes('- بند أول\n• بند ثاني\n\n  بند ثالث'), [
    'بند أول',
    'بند ثاني',
    'بند ثالث',
  ]);
});

test('normalizeDownloadUrl converts Google Drive share URLs into direct download links', () => {
  assert.equal(
    normalizeDownloadUrl('https://drive.google.com/file/d/1AbCdEf_12345/view?usp=sharing'),
    'https://drive.google.com/uc?export=download&id=1AbCdEf_12345'
  );
  assert.equal(
    normalizeDownloadUrl('https://drive.google.com/open?id=1AbCdEf_12345'),
    'https://drive.google.com/uc?export=download&id=1AbCdEf_12345'
  );
  assert.equal(
    normalizeDownloadUrl('https://github.com/sd-genesis/game/releases/download/v1.0/app.apk'),
    'https://github.com/sd-genesis/game/releases/download/v1.0/app.apk'
  );
  assert.equal(normalizeDownloadUrl('javascript:alert(1)'), '');
});
