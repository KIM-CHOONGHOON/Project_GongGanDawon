// 앱 폴더 규칙 (2027-01-01, D-72) — 안드로이드와 iOS 를 나누고 층을 지키는지 확인
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = fileURLToPath(new URL('../../App/Dawon', import.meta.url));
const OS = { android: 'A', ios: 'I' };
const LAYERS = { router: 'Route', restAPI: 'RestApi', service: 'Service', Query: 'Query' };
const list = (os, layer) => {
  const root = path.join(APP, os, layer);
  return fs.readdirSync(root, { recursive: true }).map(String).filter((f) => f.endsWith('.js')).map((f) => f.replaceAll('\\', '/'));
};

test('앱마다 backend·router·restAPI·service·Query 폴더가 있고 파일 이름이 맞음', () => {
  for (const [os, ch] of Object.entries(OS)) {
    assert.ok(fs.existsSync(path.join(APP, os, 'backend', 'index.js')));
    const ids = Object.entries(LAYERS).map(([layer, kind]) => {
      const files = list(os, layer);
      for (const f of files) assert.match(f, new RegExp(`^([a-z]{3})/${kind}_${ch}_Dawon_[A-Z]{3}_[A-Z]{3}_[A-Z]{3}_\\d{6}\\.js$`), `${os}/${layer}/${f}`);
      return files.map((f) => f.replace(`${kind}_`, '')).sort();
    });
    for (const x of ids) assert.deepEqual(x, ids[0], `${os}: 네 층의 화면이 서로 다름`);
  }
});

test('앱 파일은 자기 앱의 kit 와 바로 아래 층만 부름', () => {
  const next = { router: 'restAPI', restAPI: 'service', service: 'Query', Query: null };
  for (const [os, ch] of Object.entries(OS))
    for (const layer of Object.keys(LAYERS))
      for (const f of list(os, layer)) {
        const src = fs.readFileSync(path.join(APP, os, layer, f), 'utf8');
        const [lrg, file] = f.split('/');
        const id = file.replace(/^\w+?_(?=[AI]_)/, '');
        const allow = new Set(['../../backend/kit.js', next[layer] && `../../${next[layer]}/${lrg}/${LAYERS[next[layer]]}_${id}`]);
        for (const m of src.matchAll(/from '([^']+)'/g)) assert.ok(allow.has(m[1]), `${os}/${layer}/${f} → ${m[1]}`);
        assert.ok(!new RegExp(`\\b[${'AIW'.replace(ch, '')}]_Dawon_[A-Z]{3}_[A-Z]{3}_[A-Z]{3}_\\d{6}_\\d{6}`).test(src), `${f}: 다른 채널의 Query`);
        if (layer === 'service' || layer === 'router') assert.ok(!/SELECT |UPDATE TB_|INSERT INTO/.test(src), `${f}: SQL 은 Query 폴더에만`);
      }
});

test('두 앱에 모두 있는 화면은 앞글자와 주소 말고는 같음', () => {
  for (const layer of Object.keys(LAYERS)) {
    const ios = new Set(list('ios', layer));
    for (const f of list('android', layer)) {
      const g = f.replace('_A_Dawon_', '_I_Dawon_');
      if (!ios.has(g)) continue; // iOS 는 안드로이드 화면을 확인한 뒤 만듦
      const norm = (t) => t.replace(/\r/g, '').replace(/\b(Query_|Route_|RestApi_|Service_)?[AI]_Dawon_/g, '$1X_Dawon_').replaceAll('/api/ios/', '/api/android/').replaceAll('Dawon/ios/', 'Dawon/android/').replaceAll("'IOS'", "'ANDROID'").replaceAll('iOS', '안드로이드');
      assert.equal(norm(fs.readFileSync(path.join(APP, 'ios', layer, g), 'utf8')), norm(fs.readFileSync(path.join(APP, 'android', layer, f), 'utf8')), `${f} 와 ${g} 가 다름`);
    }
  }
});
