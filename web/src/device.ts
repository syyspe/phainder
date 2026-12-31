type Device = Pick<Navigator, 'userAgent' | 'maxTouchPoints'>

/** Safari on an iPad can present itself as a Mac, but a Mac has at most one touch point. */
export function isIphoneOrIpad({ userAgent, maxTouchPoints }: Device): boolean {
  if (/iPhone|iPad/.test(userAgent)) return true
  return userAgent.includes('Macintosh') && maxTouchPoints > 1
}

export function isMac({ userAgent, maxTouchPoints }: Device): boolean {
  return userAgent.includes('Macintosh') && maxTouchPoints <= 1
}
