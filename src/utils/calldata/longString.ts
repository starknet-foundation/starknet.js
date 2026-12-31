import { addHexPrefix, buf2hex, utf8ToUint8Array } from '../encode';
import { splitLongString } from '../shortString';

/**
 * Convert a long string to the array of felt252 that Cairo is expecting.
 * Each chunk is encoded to its explicit hex value : the value has already been identified as text,
 * so a chunk that looks like a number ('67') or like a hex string ('0x12') has to stay text.
 * @param {string} longStr text to convert
 * @returns {string[]} an array of hex strings, one per chunk of 31 characters
 * @example
 * ```typescript
 * const result = longStringToFeltArray('ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567');
 * // result = [
 * //   '0x4142434445464748494a4b4c4d4e4f505152535455565758595a3132333435',
 * //   '0x3637'
 * // ]
 * ```
 */
export function longStringToFeltArray(longStr: string): string[] {
  return splitLongString(longStr).map((chunk) => addHexPrefix(buf2hex(utf8ToUint8Array(chunk))));
}
