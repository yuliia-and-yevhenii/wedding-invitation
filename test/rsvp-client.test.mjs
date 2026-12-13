import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareRequest, submitRsvp } from '../src/lib/rsvp.mjs';

const fields = { guestName:'Тест Перевірка', attendance:'yes', drinks:[], comment:'', website:'' };

test('незмінена анкета повторюється з попереднім ID', () => {
  const first = prepareRequest(fields);
  assert.match(first.id, /^[0-9a-f]{32}$/);
  assert.equal(prepareRequest({...fields},first),first);
  assert.notEqual(prepareRequest({...fields,attendance:'no'},first).id,first.id);
});

test('лише підтвердження з правильним ID вважається успіхом', async t => {
  const url = 'https://example.invalid';
  const request = prepareRequest(fields);
  const stub = t.mock.method(globalThis, 'fetch', async () => Response.json({ok:true,id:request.id}));
  await submitRsvp(url,request);
  for (const reply of [new Response('Sign in'), Response.json({ok:true,id:'other'}),
    Response.json({ok:false,id:request.id}), new Response(null,{status:503})]) {
    stub.mock.mockImplementation(async () => reply);
    await assert.rejects(submitRsvp(url,request));
  }
  stub.mock.mockImplementation((_, {signal}) => new Promise((resolve,reject) => {
    signal.addEventListener('abort', () => reject(signal.reason));
  }));
  await assert.rejects(submitRsvp(url, request, 10), {name:'AbortError'});
});
