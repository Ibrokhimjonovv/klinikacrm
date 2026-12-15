import { TOUR_VERSION } from './index'

const PREFIX = 'tour_seen'

const makeKey = (userId, role, page) =>
  `${PREFIX}:v${TOUR_VERSION}:${userId ?? 'guest'}:${role}:${page}`

export const isTourSeen = (userId, role, page) => {
  try {
    return localStorage.getItem(makeKey(userId, role, page)) === '1'
  } catch {
    return true
  }
}

export const markTourSeen = (userId, role, page) => {
  try {
    localStorage.setItem(makeKey(userId, role, page), '1')
  } catch {
  }
}

export const resetAllTours = (userId) => {
  try {
    const marker = `:${userId ?? 'guest'}:`
    Object.keys(localStorage)
      .filter((k) => k.startsWith(`${PREFIX}:`) && k.includes(marker))
      .forEach((k) => localStorage.removeItem(k))
  } catch {
  }
}