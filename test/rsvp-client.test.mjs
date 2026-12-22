import test from 'node:test';
import assert from 'node:assert/strict';
import { prepareRequest, submitRsvp } from '../src/lib/rsvp.mjs';

const fields = { guestName:'Тест Перевірка', attendance:'yes', drinks:[], website:'' };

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

test('попередня версія скрипту отримує позначку після відхилення одного імені', async t => {
  const request = prepareRequest({ ...fields, guestName: 'Софія' });
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (_, { body }) => {
    const data = JSON.parse(body);
    calls.push(data);
    return Response.json(calls.length === 1
      ? { ok: false, error: 'invalid' }
      : { ok: true, id: data.id });
  });
  await submitRsvp('https://example.invalid', request);
  const original = JSON.parse(request.body);
  assert.deepEqual(calls, [original, { ...original, guestName: 'Софія (без прізвища)' }]);
});

test('анкета не повторює прийнятий чи непідтверджений запит і не доповнює повне ім’я', async t => {
  const request = prepareRequest({ ...fields, guestName: 'Софія' });
  const stub = t.mock.method(globalThis, 'fetch', async () => Response.json({ ok: true, id: request.id }));
  await submitRsvp('https://example.invalid', request);
  stub.mock.mockImplementation(async () => Response.json({ ok: false, error: 'busy' }));
  await assert.rejects(submitRsvp('https://example.invalid', request), /unconfirmed/);
  stub.mock.mockImplementation(async () => Response.json({ ok: false, error: 'invalid' }));
  await assert.rejects(submitRsvp('https://example.invalid', prepareRequest(fields)), /invalid/);
  assert.equal(stub.mock.callCount(), 3);
});
