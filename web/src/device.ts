type Device = Pick<Navigator, 'userAgent' | 'maxTouchPoints'>

export function isIphoneOrIpad(_device: Device): boolean {
  return false
}
