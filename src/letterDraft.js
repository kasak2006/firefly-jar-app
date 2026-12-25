// The unsent letter, kept in this browser until it's sealed or discarded.
// Keyed by user id so people sharing a browser never see each other's draft.
// Storage can be full or blocked; writing a letter must still work then.
const keyFor = (userId) => `firefly-jar-draft:${userId}`

export function loadDraft(userId) {
  try {
    const draft = JSON.parse(localStorage.getItem(keyFor(userId)))
    return typeof draft?.text === 'string' && draft.text.trim() ? draft : null
  } catch {
    return null
  }
}

export function saveDraft(userId, draft) {
  if (!draft.text.trim()) {
    clearDraft(userId)
    return
  }
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(draft))
  } catch {
    // the letter still lives in memory
  }
}

export function clearDraft(userId) {
  try {
    localStorage.removeItem(keyFor(userId))
  } catch {
    // nothing was stored
  }
}
