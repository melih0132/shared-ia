export const MAX_ROOM_MEMBERS = 4;

/**
 * Vérifie si une salle peut encore accueillir un membre (limite de 4).
 */
export function canAddMember(currentMemberCount) {
  return Number.isInteger(currentMemberCount) && currentMemberCount >= 0 && currentMemberCount < MAX_ROOM_MEMBERS;
}

/**
 * Détermine si un message en attente atteint le consensus collectif.
 * Tous les autres membres de la salle doivent approuver avant l'envoi à l'IA.
 * @param {object} params
 * @param {number[]} params.memberIds - Identifiants des membres de la salle
 * @param {number} params.authorId - Identifiant de l'auteur du message
 * @param {Array<{userId: number, approved: boolean}>} params.validations - Votes de validation
 * @returns {'approved' | 'rejected' | 'pending'}
 */
export function evaluateCollectiveValidation({ memberIds, authorId, validations }) {
  const peers = memberIds.filter((id) => id !== authorId);

  if (peers.length === 0) {
    return 'approved';
  }

  const peerSet = new Set(peers);
  const relevantVotes = new Map();

  for (const vote of validations) {
    if (peerSet.has(vote.userId)) {
      relevantVotes.set(vote.userId, Boolean(vote.approved));
    }
  }

  for (const approved of relevantVotes.values()) {
    if (!approved) {
      return 'rejected';
    }
  }

  return relevantVotes.size === peers.length ? 'approved' : 'pending';
}

/**
 * Résout un conflit lorsque plusieurs propositions concurrentes sont soumises au vote.
 * @param {Array<{id: number, votes: number[]}>} proposals - Propositions avec la liste des userIds ayant voté pour
 * @param {number} totalMembers - Nombre total de membres dans la salle
 * @returns {{ status: 'resolved' | 'tie' | 'pending', winnerId: number | null, counts: Record<number, number> }}
 */
export function resolveConflictVote(proposals, totalMembers) {
  const counts = {};
  const uniqueVoters = new Set();

  for (const proposal of proposals) {
    const validVoters = new Set(proposal.votes || []);
    counts[proposal.id] = validVoters.size;
    for (const voterId of validVoters) {
      uniqueVoters.add(voterId);
    }
  }

  if (uniqueVoters.size < totalMembers) {
    return { status: 'pending', winnerId: null, counts };
  }

  let bestId = null;
  let bestCount = -1;
  let isTie = false;

  for (const proposal of proposals) {
    const count = counts[proposal.id];
    if (count > bestCount) {
      bestCount = count;
      bestId = proposal.id;
      isTie = false;
    } else if (count === bestCount) {
      isTie = true;
    }
  }

  if (isTie || bestId === null) {
    return { status: 'tie', winnerId: null, counts };
  }

  return { status: 'resolved', winnerId: bestId, counts };
}
