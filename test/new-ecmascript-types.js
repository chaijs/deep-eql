import { assert } from 'simple-assert';
import eql from '../index.js';

const emptyFunction = Function.prototype;
const symbolExists = typeof Symbol === 'function';
const setExists = typeof Set === 'function';
const mapExists = typeof Map === 'function';
const symbolAndMapExist = symbolExists && mapExists;
const symbolAndSetExist = symbolExists && setExists;
let supportGenerators = false;
let supportArrows = false;

try {
  eval('function * foo () {}; foo');
  supportGenerators = true;
} catch {
  supportGenerators = false;
}

try {
  eval('() => {}');
  supportArrows = true;
} catch {
  supportArrows = false;
}

function describeIf(condition) {
  return condition ? describe : describe.skip;
}
describe('ES2015 Specific', function () {

  describeIf(typeof URLSearchParams === 'function')('URLSearchParams', function () {
    it('returns true for the same parameter entries', function () {
      assert(eql(new URLSearchParams('a=1&b=2'), new URLSearchParams('a=1&b=2')),
        'eql(new URLSearchParams("a=1&b=2"), new URLSearchParams("a=1&b=2"))');
    });

    it('returns false for different parameter values', function () {
      assert(eql(new URLSearchParams('a=1'), new URLSearchParams('a=2')) === false,
        'eql(new URLSearchParams("a=1"), new URLSearchParams("a=2")) === false');
    });

    it('returns false for different parameter names', function () {
      assert(eql(new URLSearchParams('a=1'), new URLSearchParams('b=1')) === false,
        'eql(new URLSearchParams("a=1"), new URLSearchParams("b=1")) === false');
    });

    it('returns false for different numbers of duplicate parameters', function () {
      assert(eql(new URLSearchParams('a=1&a=1'), new URLSearchParams('a=1')) === false,
        'eql(new URLSearchParams("a=1&a=1"), new URLSearchParams("a=1")) === false');
    });

    it('returns false for different duplicate parameter values', function () {
      assert(eql(new URLSearchParams('a=1&a=2'), new URLSearchParams('a=1&a=3')) === false,
        'eql(new URLSearchParams("a=1&a=2"), new URLSearchParams("a=1&a=3")) === false');
    });

    it('preserves parameter order', function () {
      assert(eql(new URLSearchParams('a=1&b=2'), new URLSearchParams('b=2&a=1')) === false,
        'eql(new URLSearchParams("a=1&b=2"), new URLSearchParams("b=2&a=1")) === false');
      assert(eql(new URLSearchParams('a=1&a=2'), new URLSearchParams('a=2&a=1')) === false,
        'eql(new URLSearchParams("a=1&a=2"), new URLSearchParams("a=2&a=1")) === false');
    });

    it('compares decoded values rather than the original encoding', function () {
      assert(eql(new URLSearchParams('a=hello+world'), new URLSearchParams('a=hello%20world')),
        'eql(new URLSearchParams("a=hello+world"), new URLSearchParams("a=hello%20world"))');
      assert(eql(new URLSearchParams('a'), new URLSearchParams('a=')),
        'eql(new URLSearchParams("a"), new URLSearchParams("a="))');
      assert(eql(new URLSearchParams(), new URLSearchParams('')),
        'eql(new URLSearchParams(), new URLSearchParams(""))');
    });
  });

  describeIf(typeof Headers === 'function')('Headers', function () {
    it('returns true for the same header entries', function () {
      assert(eql(new Headers({ a: '1', b: '2' }), new Headers({ a: '1', b: '2' })),
        'eql(new Headers({ a: "1", b: "2" }), new Headers({ a: "1", b: "2" }))');
    });

    it('returns false for different header values', function () {
      assert(eql(new Headers({ a: '1' }), new Headers({ a: '2' })) === false,
        'eql(new Headers({ a: "1" }), new Headers({ a: "2" })) === false');
    });

    it('returns false for different header names', function () {
      assert(eql(new Headers({ a: '1' }), new Headers({ b: '1' })) === false,
        'eql(new Headers({ a: "1" }), new Headers({ b: "1" })) === false');
    });

    it('returns false for different numbers of headers', function () {
      assert(eql(new Headers({ a: '1', b: '2' }), new Headers({ a: '1' })) === false,
        'eql(new Headers({ a: "1", b: "2" }), new Headers({ a: "1" })) === false');
    });

    it('returns true for case-insensitive header names', function () {
      assert(eql(new Headers({ 'Content-Type': 'application/json' }), new Headers({ 'content-type': 'application/json' })),
        'eql(new Headers({ "Content-Type": "application/json" }), new Headers({ "content-type": "application/json" }))');
    });

    it('returns true regardless of header insertion order', function () {
      const h1 = new Headers();
      h1.append('a', '1');
      h1.append('b', '2');
      const h2 = new Headers();
      h2.append('b', '2');
      h2.append('a', '1');
      assert(eql(h1, h2), 'eql(h1, h2)');
    });

    it('returns true for empty headers', function () {
      assert(eql(new Headers(), new Headers()),
        'eql(new Headers(), new Headers())');
    });
  });

  describeIf(typeof FormData === 'function')('FormData', function () {
    it('returns true for the same form entries', function () {
      const f1 = new FormData();
      f1.append('a', '1');
      f1.append('b', '2');
      const f2 = new FormData();
      f2.append('a', '1');
      f2.append('b', '2');
      assert(eql(f1, f2), 'eql(f1, f2)');
    });

    it('returns false for different entry values', function () {
      const f1 = new FormData();
      f1.append('a', '1');
      const f2 = new FormData();
      f2.append('a', '2');
      assert(eql(f1, f2) === false, 'eql(f1, f2) === false');
    });

    it('returns false for different entry names', function () {
      const f1 = new FormData();
      f1.append('a', '1');
      const f2 = new FormData();
      f2.append('b', '1');
      assert(eql(f1, f2) === false, 'eql(f1, f2) === false');
    });

    it('returns false for different numbers of duplicate entries', function () {
      const f1 = new FormData();
      f1.append('a', '1');
      f1.append('a', '2');
      const f2 = new FormData();
      f2.append('a', '1');
      assert(eql(f1, f2) === false, 'eql(f1, f2) === false');
    });

    it('preserves entry order', function () {
      const f1 = new FormData();
      f1.append('a', '1');
      f1.append('b', '2');
      const f2 = new FormData();
      f2.append('b', '2');
      f2.append('a', '1');
      assert(eql(f1, f2) === false, 'eql(f1, f2) === false');
    });

    it('returns true for empty FormData', function () {
      assert(eql(new FormData(), new FormData()),
        'eql(new FormData(), new FormData())');
    });
  });

  describeIf(symbolExists && typeof String.prototype[Symbol.iterator] === 'function')('string iterator', function () {

    it('returns true for Strings with same entries', function () {
      assert(eql('abc'[Symbol.iterator](), 'abc'[Symbol.iterator]()),
        'eql("abc"[Symbol.iterator](), "abc"[Symbol.iterator]())');
    });

    it('returns false for Strings with different entries', function () {
      assert(eql('abc'[Symbol.iterator](), 'def'[Symbol.iterator]()) === false,
        'eql("abc"[Symbol.iterator](), "def"[Symbol.iterator]()) === false');
    });

  });

  describeIf(symbolExists && typeof Array.prototype[Symbol.iterator] === 'function')('array iterator', function () {

    it('returns true for Arrays with same entries', function () {
      assert(eql([ 1, 2, 3 ][Symbol.iterator](), [ 1, 2, 3 ][Symbol.iterator]()),
        'eql([ 1, 2, 3 ][Symbol.iterator](), [ 1, 2, 3 ][Symbol.iterator]())');
    });

    it('returns false for Arrays with different entries', function () {
      assert(eql([ 1, 2, 3 ][Symbol.iterator](), [ 4, 5, 6 ][Symbol.iterator]()) === false,
        'eql([ 1, 2, 3 ][Symbol.iterator](), [ 4, 5, 6 ][Symbol.iterator]()) === false');
    });

  });

  describeIf(typeof Array.prototype.entries === 'function')('array iterator (entries)', function () {

    it('returns true for Arrays with same entries', function () {
      assert(eql([ 1, 2, 3 ].entries(), [ 1, 2, 3 ].entries()),
        'eql([ 1, 2, 3 ].entries(), [ 1, 2, 3 ].entries())');
    });

    it('returns false for Arrays with different entries', function () {
      assert(eql([ 1, 2, 3 ].entries(), [ 4, 5, 6 ].entries()) === false,
        'eql([ 1, 2, 3 ].entries(), [ 4, 5, 6 ].entries()) === false');
    });

  });

  describeIf(mapExists)('maps', function () {

    it('returns true for Maps with same entries', function () {
      const mapA = new Map();
      const mapB = new Map();
      mapA.set('a', 1);
      mapA.set('b', 2);
      mapA.set('c', 3);
      mapB.set('c', 3);
      mapB.set('b', 2);
      mapB.set('a', 1);
      assert(eql(mapA, mapB), 'eql(Map { a => 1, b => 2, c => 3 }, Map { a => 1, b => 2, c => 3 })');
    });

    it('returns false for Maps with different entries', function () {
      const mapA = new Map();
      const mapB = new Map();
      mapA.set('a', 1);
      mapB.set('a', 1);
      mapA.set('b', 2);
      mapB.set('b', 2);
      mapA.set('c', 3);
      mapB.set('c', 3);
      assert(eql(mapA, mapB), 'eql(Map { a => 1, b => 2, c => 3 }, Map { a => 1, b => 2, c => 3 })');
    });

    (setExists ? it : it.skip)('returns false for fake Maps', function () {
      const maplikeSet = new Set();
      Object.defineProperty(maplikeSet, 'constructor', { enumerable: false, value: Map });

      assert(eql(maplikeSet, new Map()) === false, 'eql(Set pretending to be a Map, Map { })');
    });


    it('returns true for Maps whose shared object keys have swapped values', function () {
      const keyA = {};
      const keyB = {};
      const mapA = new Map([ [ keyA, 1 ], [ keyB, 2 ] ]);
      const mapB = new Map([ [ keyA, 2 ], [ keyB, 1 ] ]);
      assert(eql(mapA, mapB), 'eql(Map { {} => 1, {} => 2 }, Map { {} => 2, {} => 1 })');
    });

    it('compares each value once when Maps have the same primitive keys', function () {
      const size = 50;
      let reads = 0;
      function createValue(id) {
        return {
          get id() {
            reads += 1;
            return id;
          },
        };
      }
      const mapA = new Map();
      const mapB = new Map();
      for (let i = 0; i < size; i += 1) {
        mapA.set(i, createValue(i));
        mapB.set(size - 1 - i, createValue(size - 1 - i));
      }
      assert(eql(mapA, mapB), 'eql(mapA, mapB)');
      assert(reads === size * 2, 'each value is read once');
    });
  });

  describeIf(symbolAndMapExist && typeof Map.prototype[Symbol.iterator] === 'function')('map iterator', function () {

    it('returns true for Map iterators with same entries', function () {
      const mapA = new Map();
      const mapB = new Map();
      mapA.set('a', 1);
      mapB.set('a', 1);
      mapA.set('b', 2);
      mapB.set('b', 2);
      mapA.set('c', 3);
      mapB.set('c', 3);
      assert(eql(mapA[Symbol.iterator](), mapB[Symbol.iterator]()),
        'eql(Map { a => 1, b => 2, c => 3 }[Symbol.iterator](), Map { a => 1, b => 2, c => 3 }[Symbol.iterator]())');
    });

    it('returns false for Map iterators with different entries', function () {
      const mapA = new Map();
      const mapB = new Map();
      mapA.set('a', 1);
      mapB.set('a', 2);
      mapA.set('b', 3);
      mapB.set('b', 4);
      mapA.set('c', 5);
      mapB.set('c', 6);
      assert(eql(mapA[Symbol.iterator](), mapB[Symbol.iterator]()) === false,
        'eql(Map { a => 1, b => 3, c => 5 }[Symbol.iterator](), ' +
        'Map { a => 2, b => 4, c => 6 }[Symbol.iterator]()) === false');
    });

  });

  describeIf(mapExists && typeof Map.prototype.entries === 'function')('map iterator (entries)', function () {

    it('returns true for Map iterators with same entries', function () {
      const mapA = new Map();
      const mapB = new Map();
      mapA.set('a', 1);
      mapB.set('a', 1);
      mapA.set('b', 2);
      mapB.set('b', 2);
      mapA.set('c', 3);
      mapB.set('c', 3);
      assert(eql(mapA.entries(), mapB.entries()),
        'eql(Map { a => 1, b => 2, c => 3 }.entries(), Map { a => 1, b => 2, c => 3 }.entries())');
    });

    it('returns false for Map iterators with different entries', function () {
      const mapA = new Map();
      const mapB = new Map();
      mapA.set('a', 1);
      mapB.set('a', 2);
      mapA.set('b', 3);
      mapB.set('b', 4);
      mapA.set('c', 5);
      mapB.set('c', 6);
      assert(eql(mapA.entries(), mapB.entries()) === false,
        'eql(Map { a => 1, b => 3, c => 5 }.entries(), ' +
        'Map { a => 2, b => 4, c => 6 }.entries()) === false');
    });

  });

  describeIf(typeof WeakMap === 'function')('weakmaps', function () {

    it('returns true for same WeakMaps', function () {
      const weakMap = new WeakMap();
      assert(eql(weakMap, weakMap), 'eql(weakMap, weakMap)');
    });

    it('returns false for different WeakMaps', function () {
      assert(eql(new WeakMap(), new WeakMap()) === false,
        'eql(new WeakMap(), new WeakMap()) === false');
    });

  });

  describeIf(setExists)('sets', function () {

    it('returns true for Sets with same entries', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add('a');
      setA.add('b');
      setA.add('c');
      setB.add('a');
      setB.add('b');
      setB.add('c');
      assert(eql(setA, setB), 'eql(Set { "a", "b", "c" }, Set { "a", "b", "c" })');
    });

    it('returns true for Sets with same entries in different order', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add('a');
      setA.add('b');
      setA.add('c');
      setB.add('b');
      setB.add('c');
      setB.add('a');
      assert(eql(setA, setB), 'eql(Set { "a", "b", "c" }, Set { "b", "c", "a" })');
    });

    it('returns true for Sets of objects with same entries in different order', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add({});
      setA.add({ a: 5 });
      setB.add({ a: 5 });
      setB.add({});
      assert(eql(setA, setB), 'eql(Set { {}, { a: 5 } }, Set { { a: 5 }, {} })');
    });

    it('returns true for Sets sharing only some of their objects', function () {
      const shared = { a: 1 };
      const setA = new Set([ shared, { a: 2 }, 'b' ]);
      const setB = new Set([ 'b', { a: 2 }, shared ]);
      assert(eql(setA, setB), 'eql(Set { shared, { a: 2 }, "b" }, Set { "b", { a: 2 }, shared })');
    });

    it('returns false for Sets with a different number of equal objects', function () {
      const shared = { a: 1 };
      const setA = new Set([ shared, { a: 1 }, { a: 2 } ]);
      const setB = new Set([ { a: 2 }, { a: 2 }, shared ]);
      assert(eql(setA, setB) === false,
        'eql(Set { shared, { a: 1 }, { a: 2 } }, Set { { a: 2 }, { a: 2 }, shared }) === false');
    });

    it('compares Sets of null-prototype objects without throwing', function () {
      // https://github.com/chaijs/deep-eql/issues/51 - Array#sort stringifies
      // entries, and null-prototype objects cannot be converted to primitives,
      // so this threw a TypeError before entries were paired without sorting.
      const duckA = Object.create(null);
      duckA.name = 'duck';
      const catA = Object.create(null);
      catA.name = 'cat';
      const catB = Object.create(null);
      catB.name = 'cat';
      const duckB = Object.create(null);
      duckB.name = 'duck';
      const setA = new Set();
      const setB = new Set();
      setA.add(duckA);
      setA.add(catA);
      setB.add(catB);
      setB.add(duckB);
      assert(eql(setA, setB) === true,
        'eql(Set { duck, cat }, Set { cat, duck }) === true (null prototypes)');
    });

    it('returns false for Sets of objects with different entries', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add({ a: 1 });
      setA.add({ b: 2 });
      setB.add({ a: 1 });
      setB.add({ b: 3 });
      assert(eql(setA, setB) === false, 'eql(Set { { a: 1 }, { b: 2 } }, Set { { a: 1 }, { b: 3 } }) === false');
    });

    it('returns true for Sets with nested entries', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add([ [], [], [] ]);
      setB.add([ [], [], [] ]);
      assert(eql(setA, setB) === true, 'eql(Set [ [], [], [] ], Set [ [], [], [] ]) === true');
    });

    it('returns true for Sets with same circular references', function () {
      const setA = new Set();
      const setB = new Set();
      const setC = new Set();
      setA.add(setC);
      setB.add(setC);
      setC.add(setA);
      setC.add(setB);
      assert(eql(setA, setB) === true, 'eql(Set { setC }, Set { setC }) === true');
    });

    it('returns false for Sets with different entries', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add('a');
      setA.add('b');
      setA.add('c');
      setB.add('d');
      setB.add('e');
      setB.add('f');
      assert(eql(setA, setB) === false, 'eql(Set { "a", "b", "c" }, Set { "d", "e", "f" }) === false');
    });

    it('returns true for circular Sets', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add(setB);
      setB.add(setA);
      assert(eql(setA, setB) === true, 'eql(Set { -> }, Set { <- }) === true');
    });

    (mapExists ? it : it.skip)('returns false for fake Sets', function () {
      const setlikeMap = new Map();
      Object.defineProperty(setlikeMap, 'constructor', { enumerable: false, value: Set });

      assert(eql(setlikeMap, new Set()) === false, 'eql(Map pretending to be a Set, Set { })');
    });

  });

  describeIf(symbolAndSetExist && typeof Set.prototype[Symbol.iterator] === 'function')('set iterator', function () {

    it('returns true for Sets with same entries', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add('a');
      setA.add('b');
      setA.add('c');
      setB.add('c');
      setB.add('b');
      setB.add('a');
      assert(eql(setA[Symbol.iterator](), setB[Symbol.iterator]()),
        'eql(Set { "a", "b", "c" }[Symbol.iterator](), Set { "a", "b", "c" }[Symbol.iterator]())');
    });

    it('returns false for Sets with different entries', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add('a');
      setA.add('b');
      setA.add('c');
      setB.add('d');
      setB.add('e');
      setB.add('f');
      assert(eql(setA[Symbol.iterator](), setB[Symbol.iterator]()) === false,
        'eql(Set { "a", "b", "c" }[Symbol.iterator](), Set { "d", "e", "f" }[Symbol.iterator]()) === false');
    });

  });

  describeIf(setExists && typeof Set.prototype.entries === 'function')('set iterator (entries)', function () {

    it('returns true for Sets with same entries', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add('a');
      setA.add('b');
      setA.add('c');
      setB.add('c');
      setB.add('b');
      setB.add('a');
      assert(eql(setA.entries(), setB.entries()),
        'eql(Set { "a", "b", "c" }.entries(), Set { "a", "b", "c" }.entries())');
    });

    it('returns false for Sets with different entries', function () {
      const setA = new Set();
      const setB = new Set();
      setA.add('a');
      setA.add('b');
      setA.add('c');
      setB.add('d');
      setB.add('e');
      setB.add('f');
      assert(eql(setA.entries(), setB.entries()) === false,
        'eql(Set { "a", "b", "c" }.entries(), Set { "d", "e", "f" }.entries()) === false');
    });

  });

  describeIf(typeof WeakSet === 'function')('weaksets', function () {

    it('returns true for same WeakSets', function () {
      const weakSet = new WeakSet();
      assert(eql(weakSet, weakSet), 'eql(weakSet, weakSet)');
    });

    it('returns false for different WeakSets', function () {
      assert(eql(new WeakSet(), new WeakSet()) === false,
        'eql(new WeakSet(), new WeakSet()) === false');
    });

  });

  describeIf(typeof Symbol === 'function')('symbol', function () {

    it('returns true for the same symbols', function () {
      const sym = Symbol();
      assert(eql(sym, sym), 'eql(sym, sym)');
      assert(eql(Symbol.iterator, Symbol.iterator), 'eql(Symbol.iterator, Symbol.iterator)');
    });

    it('returns false for different symbols', function () {
      assert(eql(Symbol(), Symbol()) === false, 'eql(Symbol(), Symbol()) === false');
    });

  });

  describeIf(typeof Promise === 'function')('promise', function () {

    it('returns true for the same promises', function () {
      const promiseResolve = Promise.resolve();
      const promiseReject = Promise.reject();
      const promisePending = new Promise(emptyFunction);
      assert(eql(promiseResolve, promiseResolve), 'eql(promiseResolve, promiseResolve)');
      assert(eql(promiseReject, promiseReject), 'eql(promiseReject, promiseReject)');
      assert(eql(promisePending, promisePending), 'eql(promisePending, promisePending)');

      promiseReject.catch(function () {});
    });


    it('returns false for different promises', function () {
      assert(eql(Promise.resolve(), Promise.resolve()) === false,
        'eql(Promise.resolve(), Promise.resolve()) === false');

      const promiseRejectA = Promise.reject();
      const promiseRejectB = Promise.reject();
      assert(eql(promiseRejectA, promiseRejectB) === false,
        'eql(Promise.reject(), Promise.reject()) === false');

      promiseRejectA.catch(function () {});
      promiseRejectB.catch(function () {});

      assert(eql(new Promise(emptyFunction), new Promise(emptyFunction)) === false,
        'eql(new Promise(emptyFunction), new Promise(emptyFunction)) === false');
    });

  });

  describeIf(typeof Int8Array === 'function')('int8array', function () {

    it('returns true for arrays with same values', function () {
      assert(eql(new Int8Array(1, 2, 3, 4), new Int8Array(1, 2, 3, 4)),
        'eql(new Int8Array(1, 2, 3, 4), new Int8Array(1, 2, 3, 4))');
    });

    it('returns false for arrays with different values', function () {
      assert(eql(new Int8Array(1, 2, 3, 4), new Int8Array(5, 6, 7, 8)) === false,
        'eql(new Int8Array(1, 2, 3, 4), new Int8Array(5, 6, 7, 8)) === false');
      assert(eql(new Int8Array(1, 2, 3, 4), new Int8Array(4, 2, 3, 4)) === false,
        'eql(new Int8Array(1, 2, 3, 4), new Int8Array(4, 2, 3, 4)) === false');
    });

  });

  describeIf(typeof Uint8Array === 'function')('uint8array', function () {

    it('returns true for arrays with same values', function () {
      assert(eql(new Uint8Array(1, 2, 3, 4), new Uint8Array(1, 2, 3, 4)),
        'eql(new Uint8Array(1, 2, 3, 4), new Uint8Array(1, 2, 3, 4))');
    });

    it('returns false for arrays with different values', function () {
      assert(eql(new Uint8Array(1, 2, 3, 4), new Uint8Array(5, 6, 7, 8)) === false,
        'eql(new Uint8Array(1, 2, 3, 4), new Uint8Array(5, 6, 7, 8)) === false');
      assert(eql(new Uint8Array(1, 2, 3, 4), new Uint8Array(4, 2, 3, 4)) === false,
        'eql(new Uint8Array(1, 2, 3, 4), new Uint8Array(4, 2, 3, 4)) === false');
    });

  });

  describeIf(typeof Uint8ClampedArray === 'function')('uint8clampedarray', function () {

    it('returns true for arrays with same values', function () {
      assert(eql(new Uint8ClampedArray(1, 2, 3, 4), new Uint8ClampedArray(1, 2, 3, 4)),
        'eql(new Uint8ClampedArray(1, 2, 3, 4), new Uint8ClampedArray(1, 2, 3, 4))');
    });

    it('returns false for arrays with different values', function () {
      assert(eql(new Uint8ClampedArray(1, 2, 3, 4), new Uint8ClampedArray(5, 6, 7, 8)) === false,
        'eql(new Uint8ClampedArray(1, 2, 3, 4), new Uint8ClampedArray(5, 6, 7, 8)) === false');
      assert(eql(new Uint8ClampedArray(1, 2, 3, 4), new Uint8ClampedArray(4, 2, 3, 4)) === false,
        'eql(new Uint8ClampedArray(1, 2, 3, 4), new Uint8ClampedArray(4, 2, 3, 4)) === false');
    });

  });

  describeIf(typeof Int16Array === 'function')('int16array', function () {

    it('returns true for arrays with same values', function () {
      assert(eql(new Int16Array(1, 2, 3, 4), new Int16Array(1, 2, 3, 4)),
        'eql(new Int16Array(1, 2, 3, 4), new Int16Array(1, 2, 3, 4))');
    });

    it('returns false for arrays with different values', function () {
      assert(eql(new Int16Array(1, 2, 3, 4), new Int16Array(5, 6, 7, 8)) === false,
        'eql(new Int16Array(1, 2, 3, 4), new Int16Array(5, 6, 7, 8)) === false');
      assert(eql(new Int16Array(1, 2, 3, 4), new Int16Array(4, 2, 3, 4)) === false,
        'eql(new Int16Array(1, 2, 3, 4), new Int16Array(4, 2, 3, 4)) === false');
    });

  });

  describeIf(typeof Uint16Array === 'function')('uint16array', function () {

    it('returns true for arrays with same values', function () {
      assert(eql(new Uint16Array(1, 2, 3, 4), new Uint16Array(1, 2, 3, 4)),
        'eql(new Uint16Array(1, 2, 3, 4), new Uint16Array(1, 2, 3, 4))');
    });

    it('returns false for arrays with different values', function () {
      assert(eql(new Uint16Array(1, 2, 3, 4), new Uint16Array(5, 6, 7, 8)) === false,
        'eql(new Uint16Array(1, 2, 3, 4), new Uint16Array(5, 6, 7, 8)) === false');
      assert(eql(new Uint16Array(1, 2, 3, 4), new Uint16Array(4, 2, 3, 4)) === false,
        'eql(new Uint16Array(1, 2, 3, 4), new Uint16Array(4, 2, 3, 4)) === false');
    });

  });

  describeIf(typeof Int32Array === 'function')('int32array', function () {

    it('returns true for arrays with same values', function () {
      assert(eql(new Int32Array(1, 2, 3, 4), new Int32Array(1, 2, 3, 4)),
        'eql(new Int32Array(1, 2, 3, 4), new Int32Array(1, 2, 3, 4))');
    });

    it('returns false for arrays with different values', function () {
      assert(eql(new Int32Array(1, 2, 3, 4), new Int32Array(5, 6, 7, 8)) === false,
        'eql(new Int32Array(1, 2, 3, 4), new Int32Array(5, 6, 7, 8)) === false');
      assert(eql(new Int32Array(1, 2, 3, 4), new Int32Array(4, 2, 3, 4)) === false,
        'eql(new Int32Array(1, 2, 3, 4), new Int32Array(4, 2, 3, 4)) === false');
    });

  });

  describeIf(typeof Uint32Array === 'function')('uint32array', function () {

    it('returns true for arrays with same values', function () {
      assert(eql(new Uint32Array(1, 2, 3, 4), new Uint32Array(1, 2, 3, 4)),
        'eql(new Uint32Array(1, 2, 3, 4), new Uint32Array(1, 2, 3, 4))');
    });

    it('returns false for arrays with different values', function () {
      assert(eql(new Uint32Array(1, 2, 3, 4), new Uint32Array(5, 6, 7, 8)) === false,
        'eql(new Uint32Array(1, 2, 3, 4), new Uint32Array(5, 6, 7, 8)) === false');
      assert(eql(new Uint32Array(1, 2, 3, 4), new Uint32Array(4, 2, 3, 4)) === false,
        'eql(new Uint32Array(1, 2, 3, 4), new Uint32Array(4, 2, 3, 4)) === false');
    });

  });

  describeIf(typeof Float32Array === 'function')('float32array', function () {

    it('returns true for arrays with same values', function () {
      assert(eql(new Float32Array(1, 2, 3, 4), new Float32Array(1, 2, 3, 4)),
        'eql(new Float32Array(1, 2, 3, 4), new Float32Array(1, 2, 3, 4))');
    });

    it('returns false for arrays with different values', function () {
      assert(eql(new Float32Array(1, 2, 3, 4), new Float32Array(5, 6, 7, 8)) === false,
        'eql(new Float32Array(1, 2, 3, 4), new Float32Array(5, 6, 7, 8)) === false');
      assert(eql(new Float32Array(1, 2, 3, 4), new Float32Array(4, 2, 3, 4)) === false,
        'eql(new Float32Array(1, 2, 3, 4), new Float32Array(4, 2, 3, 4)) === false');
    });

  });

  describeIf(typeof Float64Array === 'function')('float64array', function () {

    it('returns true for arrays with same values', function () {
      assert(eql(new Float64Array(1, 2, 3, 4), new Float64Array(1, 2, 3, 4)),
        'eql(new Float64Array(1, 2, 3, 4), new Float64Array(1, 2, 3, 4))');
    });

    it('returns false for arrays with different values', function () {
      assert(eql(new Float64Array(1, 2, 3, 4), new Float64Array(5, 6, 7, 8)) === false,
        'eql(new Float64Array(1, 2, 3, 4), new Float64Array(5, 6, 7, 8)) === false');
      assert(eql(new Float64Array(1, 2, 3, 4), new Float64Array(4, 2, 3, 4)) === false,
        'eql(new Float64Array(1, 2, 3, 4), new Float64Array(4, 2, 3, 4)) === false');
    });

  });

  describeIf(typeof DataView === 'function')('dataview', function () {

    it('returns true for arrays with same values', function () {
      const dataViewA = new DataView(new ArrayBuffer(4));
      dataViewA.setUint8(0, 1);
      dataViewA.setUint8(1, 2);
      dataViewA.setUint8(2, 3);
      dataViewA.setUint8(3, 4);
      const dataViewB = new DataView(new ArrayBuffer(4));
      dataViewB.setUint8(0, 1);
      dataViewB.setUint8(1, 2);
      dataViewB.setUint8(2, 3);
      dataViewB.setUint8(3, 4);
      assert(eql(dataViewA, dataViewB),
        'eql(dataViewA, dataViewB)');
    });

    it('returns false for arrays with different lengths', function () {
      assert(eql(new DataView(new ArrayBuffer(4)), new DataView(new ArrayBuffer(1))) === false,
        'eql(new DataView(new ArrayBuffer(4)), new DataView(new ArrayBuffer(1))) === false');
    });

    it('returns false for arrays with different values', function () {
      const dataViewA = new DataView(new ArrayBuffer(4));
      dataViewA.setUint8(0, 1);
      dataViewA.setUint8(1, 2);
      dataViewA.setUint8(2, 3);
      dataViewA.setUint8(3, 4);
      const dataViewB = new DataView(new ArrayBuffer(4));
      dataViewB.setUint8(0, 5);
      dataViewB.setUint8(1, 6);
      dataViewB.setUint8(2, 7);
      dataViewB.setUint8(3, 8);
      assert(eql(dataViewA, dataViewB) === false,
        'eql(dataViewA, dataViewB) === false');
    });

  });

  describeIf(typeof ArrayBuffer === 'function')('arraybuffer', function () {

    it('returns true for arrays with same values', function () {
      assert(eql(new ArrayBuffer(1), new ArrayBuffer(1)),
        'eql(new ArrayBuffer(1), new ArrayBuffer(1)))');
    });

    it('returns false for arrays with different lengths', function () {
      assert(eql(new ArrayBuffer(1), new ArrayBuffer(4)) === false,
        'eql(new ArrayBuffer(1), new ArrayBuffer(4)) === false');
    });

    it('returns false for arrays with different values', function () {
      const dataViewA = new DataView(new ArrayBuffer(4));
      dataViewA.setUint8(0, 1);
      dataViewA.setUint8(1, 2);
      dataViewA.setUint8(2, 3);
      dataViewA.setUint8(3, 4);
      const dataViewB = new DataView(new ArrayBuffer(4));
      dataViewB.setUint8(0, 5);
      dataViewB.setUint8(1, 6);
      dataViewB.setUint8(2, 7);
      dataViewB.setUint8(3, 8);
      assert(eql(dataViewA.buffer, dataViewB.buffer) === false,
        'eql(dataViewA.buffer, dataViewB.buffer) === false');
    });

  });

  describeIf(typeof SharedArrayBuffer === 'function')('SharedArrayBuffer', function () {
    it('returns true for shared buffers with matching bytes', function () {
      const bufferA = new SharedArrayBuffer(2);
      const bufferB = new SharedArrayBuffer(2);
      new Uint8Array(bufferA).set([1, 2]);
      new Uint8Array(bufferB).set([1, 2]);
      assert(eql(bufferA, bufferB), 'eql(bufferA, bufferB)');
    });

    it('returns false for shared buffers with different bytes', function () {
      const bufferA = new SharedArrayBuffer(2);
      const bufferB = new SharedArrayBuffer(2);
      new Uint8Array(bufferA).set([1, 2]);
      new Uint8Array(bufferB).set([1, 3]);
      assert(eql(bufferA, bufferB) === false, 'eql(bufferA, bufferB) === false');
    });

    it('returns false for shared buffers with different lengths', function () {
      assert(eql(new SharedArrayBuffer(1), new SharedArrayBuffer(2)) === false,
        'eql(new SharedArrayBuffer(1), new SharedArrayBuffer(2)) === false');
    });
  });

  describeIf(supportArrows)('arrow function', function () {

    it('returns true for same arrow functions', function () {
      const arrow = eval('() => {}');
      assert(eql(arrow, arrow),
        'eql(arrow, arrow)');
    });

    it('returns false for different arrow functions', function () {
      assert(eql(eval('() => {}'), eval('() => {}')) === false,
        'eql(() => {}, () => {}) === false');
    });

  });

  describeIf(supportGenerators)('generator function', function () {

    it('returns true for same arrow functions', function () {
      const generator = eval('function * generator() {}; generator');
      assert(eql(generator, generator),
        'eql(generator, generator)');
    });

    it('returns false for different arrow functions', function () {
      assert(eql(eval('function * generator() {}; generator'), eval('function * generator() {}; generator')) === false,
        'eql(function * generator() {}, function * generator() {}) === false');
    });

  });

  describeIf(supportGenerators)('generator', function () {

    it('returns true for same generator function calls', function () {
      const generator = eval('function * generator() { yield 1; yield 2; }; generator');
      assert(eql(generator(), generator()),
        'eql(generator(), generator())');
    });

    it('returns true for different generator function calls that return same results', function () {
      const generatorA = eval('function * generatorA() { yield 1; yield 2; }; generatorA');
      const generatorB = eval('function * generatorB() { yield 1; yield 2; }; generatorB');
      assert(eql(generatorA(), generatorB()),
        'eql(generatorA(), generatorB())');
    });

    it('returns true for different generator function calls are at level of iteration with same results', function () {
      const generatorA = eval('function * generatorA() { yield 1; yield 2; yield 3; }; generatorA');
      const generatorB = eval('function * generatorB() { yield 6; yield 2; yield 3; }; generatorB');
      const generatorAIterator = generatorA();
      const generatorBIterator = generatorB();
      generatorAIterator.next();
      generatorBIterator.next();
      assert(eql(generatorAIterator, generatorBIterator),
        'eql(generatorAIterator, generatorBIterator');
    });

    it('returns false for same generator function calls that return different results', function () {
      const generator = eval('let set = 0; function * generator() { yield set++; }; generator');
      assert(eql(generator(), generator()) === false,
        'eql(generator(), generator()) === false');
    });

    it('returns false for generators at different stages of iteration', function () {
      const generatorA = eval('function * generatorA() { yield 1; yield 2; }; generatorA');
      const generatorB = eval('function * generatorB() { yield 1; yield 2; }; generatorB');
      const generatorBIterator = generatorB();
      generatorBIterator.next();
      assert(eql(generatorA(), generatorBIterator) === false,
        'eql(generatorA(), generatorBIterator) === false');
    });

    it('returns false for generators if one is done', function () {
      const generatorA = eval('function * generatorA() { yield 1; yield 2; }; generatorA');
      const generatorB = eval('function * generatorB() { yield 1; yield 2; }; generatorB');
      const generatorBIterator = generatorB();
      generatorBIterator.next();
      generatorBIterator.next();
      generatorBIterator.next();
      assert(eql(generatorA(), generatorBIterator) === false,
        'eql(generatorA(), generatorBIterator) === false');
    });

  });

});
