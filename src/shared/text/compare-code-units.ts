/**
 * Orders strings the same on every machine and never calls two different strings equal, as a locale can.
 * @ensures result === -1 || result === 0 || result === 1
 * @ensures (result === 0) === (left === right)
 * @ensures (result < 0) === (left < right)
 */
export function compareCodeUnits(left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0
}
