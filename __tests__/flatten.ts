import { describe, expect, it } from '@jest/globals';
import { Collection, List, Map, Range, Seq, fromJS } from 'immutable';

describe('flatten', () => {
  it('flattens sequences one level deep', () => {
    const nested = fromJS([
      [1, 2],
      [3, 4],
      [5, 6],
    ]);
    const flat = nested.flatten();
    expect(flat.toJS()).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it('flattening a List returns a List', () => {
    const nested = fromJS([[1], 2, 3, [4, 5, 6]]);
    const flat = nested.flatten();
    expect(flat.toString()).toEqual('List [ 1, 2, 3, 4, 5, 6 ]');
  });

  it('gives the correct iteration count', () => {
    const nested = fromJS([
      [1, 2, 3],
      [4, 5, 6],
    ]);
    const flat = nested.flatten();
    // @ts-expect-error -- `flatten` return type should be improved
    expect(flat.forEach((x: number) => x < 4)).toEqual(4);
  });

  type SeqType = number | Array<number> | Collection<number, number>;

  it('flattens only Sequences (not sequenceables)', () => {
    const nested = Seq<SeqType>([Range(1, 3), [3, 4], List([5, 6, 7]), 8]);
    const flat = nested.flatten();
    expect(flat.toJS()).toEqual([1, 2, [3, 4], 5, 6, 7, 8]);
  });

  it('can be reversed', () => {
    const nested = Seq<SeqType>([Range(1, 3), [3, 4], List([5, 6, 7]), 8]);
    const flat = nested.flatten();
    const reversed = flat.reverse();
    expect(reversed.toJS()).toEqual([8, 7, 6, 5, [3, 4], 2, 1]);
  });

  it('can flatten at various levels of depth', () => {
    const deeplyNested = fromJS([
      [
        [
          ['A', 'B'],
          ['A', 'B'],
        ],
        [
          ['A', 'B'],
          ['A', 'B'],
        ],
      ],
      [
        [
          ['A', 'B'],
          ['A', 'B'],
        ],
        [
          ['A', 'B'],
          ['A', 'B'],
        ],
      ],
    ]);

    // deeply flatten
    expect(deeplyNested.flatten().toJS()).toEqual([
      'A',
      'B',
      'A',
      'B',
      'A',
      'B',
      'A',
      'B',
      'A',
      'B',
      'A',
      'B',
      'A',
      'B',
      'A',
      'B',
    ]);

    // shallow flatten
    expect(deeplyNested.flatten(true).toJS()).toEqual([
      [
        ['A', 'B'],
        ['A', 'B'],
      ],
      [
        ['A', 'B'],
        ['A', 'B'],
      ],
      [
        ['A', 'B'],
        ['A', 'B'],
      ],
      [
        ['A', 'B'],
        ['A', 'B'],
      ],
    ]);

    // flatten two levels
    expect(deeplyNested.flatten(2).toJS()).toEqual([
      ['A', 'B'],
      ['A', 'B'],
      ['A', 'B'],
      ['A', 'B'],
      ['A', 'B'],
      ['A', 'B'],
      ['A', 'B'],
      ['A', 'B'],
    ]);
  });

  describe('flatMap', () => {
    it('first maps, then shallow flattens', () => {
      const numbers = Range(97, 100);
      const letters = numbers.flatMap((v) =>
        fromJS([String.fromCharCode(v), String.fromCharCode(v).toUpperCase()])
      );
      expect(letters.toJS()).toEqual(['a', 'A', 'b', 'B', 'c', 'C']);
    });

    it('maps to sequenceables, not only Sequences.', () => {
      const numbers = Range(97, 100);
      // the map function returns an Array, rather than a Collection.
      // Array is iterable, so this works just fine.
      const letters = numbers.flatMap((v) => [
        String.fromCharCode(v),
        String.fromCharCode(v).toUpperCase(),
      ]);
      expect(letters.toJS()).toEqual(['a', 'A', 'b', 'B', 'c', 'C']);
    });

    it('iterates the keys of the flattened sequence', () => {
      const letters = Seq(['a', 'b']).flatMap((v) => [v, v.toUpperCase()]);
      expect(Array.from(letters.keys())).toEqual([0, 1, 2, 3]);
      expect(Array.from(letters.keys())).toEqual(letters.keySeq().toArray());
    });
  });

  it('iterates the keys of a lazily flattened indexed sequence', () => {
    const flat = Seq([List([1, 2]), 3, List([List([4]), 5])]).flatten();
    expect(Array.from(flat.keys())).toEqual([0, 1, 2, 3, 4]);
    expect(Array.from(flat.entries())).toEqual([
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
    ]);

    const shallow = Seq([List([1, 2]), List([List([3])])]).flatten(true);
    expect(Array.from(shallow.keys())).toEqual([0, 1, 2]);
  });

  it('iterates the keys of a lazily flattened keyed sequence', () => {
    const flat = Seq.Keyed({
      x: Map({ a: 1, b: 2 }),
      y: Map({ c: 3 }),
    }).flatten() as Seq.Keyed<string, number>;
    expect(Array.from(flat.keys())).toEqual(['a', 'b', 'c']);
    expect(Array.from(flat.keys())).toEqual(flat.keySeq().toArray());
    // flip() reads the values from the keys
    expect(Array.from(flat.flip().values())).toEqual(['a', 'b', 'c']);
  });
});
