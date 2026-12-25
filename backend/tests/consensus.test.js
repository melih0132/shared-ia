import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_ROOM_MEMBERS,
  canAddMember,
  evaluateCollectiveValidation,
  resolveConflictVote,
} from '../src/utils/consensus.js';

describe('Room capacity rules', () => {
  it('allows adding members up to MAX_ROOM_MEMBERS (4)', () => {
    assert.equal(MAX_ROOM_MEMBERS, 4);
    assert.equal(canAddMember(0), true);
    assert.equal(canAddMember(3), true);
    assert.equal(canAddMember(4), false);
    assert.equal(canAddMember(-1), false);
  });
});

describe('Collective message validation', () => {
  it('auto-approves when the author is alone in the room', () => {
    const status = evaluateCollectiveValidation({
      memberIds: [1],
      authorId: 1,
      validations: [],
    });
    assert.equal(status, 'approved');
  });

  it('stays pending until every peer validates', () => {
    const status = evaluateCollectiveValidation({
      memberIds: [1, 2, 3],
      authorId: 1,
      validations: [{ userId: 2, approved: true }],
    });
    assert.equal(status, 'pending');
  });

  it('approves when all peers approve and ignores non-member votes', () => {
    const status = evaluateCollectiveValidation({
      memberIds: [1, 2, 3],
      authorId: 1,
      validations: [
        { userId: 99, approved: false },
        { userId: 2, approved: true },
        { userId: 3, approved: true },
      ],
    });
    assert.equal(status, 'approved');
  });

  it('rejects as soon as any peer rejects', () => {
    const status = evaluateCollectiveValidation({
      memberIds: [1, 2, 3, 4],
      authorId: 1,
      validations: [
        { userId: 2, approved: true },
        { userId: 3, approved: false },
      ],
    });
    assert.equal(status, 'rejected');
  });
});

describe('Conflict vote resolution', () => {
  it('stays pending while not all room members have voted', () => {
    const result = resolveConflictVote(
      [
        { id: 10, votes: [1] },
        { id: 11, votes: [2] },
      ],
      3
    );
    assert.equal(result.status, 'pending');
    assert.equal(result.winnerId, null);
  });

  it('resolves with the winning proposal when majority is reached', () => {
    const result = resolveConflictVote(
      [
        { id: 10, votes: [1, 3] },
        { id: 11, votes: [2] },
      ],
      3
    );
    assert.equal(result.status, 'resolved');
    assert.equal(result.winnerId, 10);
    assert.deepEqual(result.counts, { 10: 2, 11: 1 });
  });

  it('detects a tie when top proposals have equal votes', () => {
    const result = resolveConflictVote(
      [
        { id: 10, votes: [1, 2] },
        { id: 11, votes: [3, 4] },
      ],
      4
    );
    assert.equal(result.status, 'tie');
    assert.equal(result.winnerId, null);
  });
});
