import { expect, test } from 'vitest';
import { SessionFairScheduler } from '../../src/worker/imports/session-fair-scheduler';
test('distribuye turnos entre sesiones sin alterar orden interno ni saltar barreras', () => {
 const queue = new SessionFairScheduler<string>(8);
 queue.push('a1','A','interactive'); queue.push('a2','A','interactive'); queue.push('a3','A','interactive');
 queue.push('b1','B','interactive'); queue.push('b2','B','interactive');
 queue.push('barrier',null,'barrier'); queue.push('c1','C','interactive');
 expect(Array.from({length:7},()=>queue.next())).toEqual(['a1','b1','a2','b2','a3','barrier','c1']);
});
