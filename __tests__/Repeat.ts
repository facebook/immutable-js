import { describe, expect, it } from '@jest/globals';
import { Repeat } from 'immutable';

describe('Repeat', () => {
  it('fixed repeat', () => {
    const v = Repeat('wtf', 3);
    expect(v.size).toBe(3);
    expect(v.first()).toBe('wtf');
    expect(v.rest().toArray()).toEqual(['wtf', 'wtf']);
    expect(v.last()).toBe('wtf');
    expect(v.butLast().toArray()).toEqual(['wtf', 'wtf']);
    expect(v.toArray()).toEqual(['wtf', 'wtf', 'wtf']);
    expect(v.join()).toEqual('wtf,wtf,wtf');
  });

  it('does not claim to be equal to undefined', () => {
    expect(Repeat(1).equals(undefined)).toEqual(false);
  });

  it('indexOf and lastIndexOf return the first and last index', () => {
    const v = Repeat('wtf', 3);
    expect(v.indexOf('wtf')).toBe(0);
    expect(v.lastIndexOf('wtf')).toBe(2);
    expect(v.indexOf('nope')).toBe(-1);
    expect(v.lastIndexOf('nope')).toBe(-1);
  });

  it('floors a fractional repeat count', () => {
    const v = Repeat('wtf', 2.5);
    expect(v.size).toBe(2);
    expect(v.toArray()).toEqual(['wtf', 'wtf']);
    expect(v.lastIndexOf('wtf')).toBe(1);
  });

  it('treats a NaN repeat count as empty', () => {
    const v = Repeat('wtf', NaN);
    expect(v.size).toBe(0);
    expect(v.isEmpty()).toBe(true);
    expect(v.toArray()).toEqual([]);
  });

  it('lastIndexOf on an empty Repeat returns -1', () => {
    const v = Repeat('wtf', 0);
    expect(v.indexOf('wtf')).toBe(-1);
    expect(v.lastIndexOf('wtf')).toBe(-1);
  });
});
