/**
 * Get the index of an element in an array
 *
 * @param {array} this_array
 * @param {function} filter
 * @returns {number}
 *
 */
export function indexOfFilter(this_array, filter) {
  const element = this_array.filter(filter)[0] ?? null;
  if (element) {
    return this_array.indexOf(element);
  }
  return null;
}

/**
 * Splits an array into subarrays based on a specified delimiter.
 *
 * @param {array} seq - The array to be split.
 * @param {string} delimiter - The delimiter to split the array by.
 * @return {array} An array of subarrays split by the delimiter.
 *
 */
export function splitArray(this_seq, delimiter, additionalCallback = () => null) {
  if (typeof this_seq === "string") {
    return this_seq.split(delimiter).map((item, i) => {
      const result = [item];
      additionalCallback(item, i);
      return result;
    });
  }
  if (isIterable(this_seq)) {
    return Array.from(this_seq).map((item, i) => {
      const result = String(item).split(delimiter);
      additionalCallback(item, i);
      return result;
    });
  }
  return [];
}

/**
 * Sorts elements from a settings object or array based on a provided mode function.
 *
 * @param {object|array} this_object_or_sequence - The input object or array to be sorted.
 * @param {function} mode - A comparator function that determines the sort order.
 * @return {array} An array of sorted elements, each element is an object with 'id' and 'value'.
 *
 */
export function getSortedElements(this_object_or_sequence, mode) {
  const arr = [];
  const iterableCandidate =
    Array.isArray(this_object_or_sequence) ||
    isIterable(this_object_or_sequence)
      ? this_object_or_sequence
      : Object.entries(this_object_or_sequence);
  for (const [key, value] of iterableCandidate) {
    arr.push({ key, value });
  }
  arr.sort((a, b) => mode(a) - mode(b));
  return arr;
}

/**
 * Converts an array to an object, using the elements of the array as values, and
 * either the provided keys array or the array indices as keys.
 *
 * @param {array} this_array - The array to be converted.
 * @param {array} keys - The array of keys to use. If not provided, the array
 * indices will be used.
 * @return {object} The object with the array values as properties.
 *
 */
export function convertArrayToObject(this_array, keys, additionalCallback = () => null) {
  if (!this_array || this_array.length === 0) {
    return null;
  }
  const isNotArray = !Array.isArray(keys);
  if (isNotArray && isIterable(keys)) {
    keys = Array.from(keys);
  } else if (isNotArray) {
    keys = this_array.map((_, k) => `${k}`);
  }
  const map = {};
  for (let i = 0; i < keys.length; i++) {
    map[keys[i]] = this_array[i] ?? undefined;
    additionalCallback(keys[i], this_array[i], i);
  }
  return map;
}

/**
 * Determines if the provided data is iterable.
 *
 * @param {any} data - The data to be checked for iterability.
 * @return {boolean} - Returns true if the value is non-null and
 *                     exposes a valid iterator function.
 */

export function isIterable(data) {
  // eslint-disable-next-line eqeqeq
  return data != null && typeof data[Symbol.iterator] === "function";
}

export function normalizeArrayIndex(length, index, allowEnd = true) {
  if (!Number.isInteger(length) || length < 0) {
    throw new TypeError(
      "normalizeArrayIndex length must be a non-negative integer",
    );
  }
  if (!Number.isFinite(index)) {
    throw new TypeError("normalizeArrayIndex index must be a finite number");
  }

  const normalizedIndex = Math.trunc(index);
  const maxIndex = allowEnd ? length : Math.max(length - 1, 0);
  return Math.max(0, Math.min(normalizedIndex, maxIndex));
}

export function rotateArray(this_array, positions = 1) {
  if (!Array.isArray(this_array)) {
    throw new TypeError("rotateArray requires an array");
  }
  if (!Number.isFinite(positions)) {
    throw new TypeError("rotateArray positions must be a finite number");
  }
  if (this_array.length < 2) {
    return [...this_array];
  }

  const normalizedPositions = Math.trunc(positions) % this_array.length;
  if (normalizedPositions === 0) {
    return [...this_array];
  }

  const pivot =
    normalizedPositions > 0
      ? this_array.length - normalizedPositions
      : Math.abs(normalizedPositions);

  return [...this_array.slice(pivot), ...this_array.slice(0, pivot)];
}

export function moveArrayItem(this_array, fromIndex, toIndex) {
  if (!Array.isArray(this_array)) {
    throw new TypeError("moveArrayItem requires an array");
  }
  if (this_array.length < 2) {
    return [...this_array];
  }

  const normalizedFromIndex = normalizeArrayIndex(
    this_array.length,
    fromIndex,
    false,
  );
  const nextArray = [...this_array];
  const [item] = nextArray.splice(normalizedFromIndex, 1);
  const normalizedToIndex = normalizeArrayIndex(
    nextArray.length,
    toIndex,
    true,
  );

  nextArray.splice(normalizedToIndex, 0, item);
  return nextArray;
}

export function rotateArrayItem(this_array, index, positions = 1) {
  if (!Array.isArray(this_array)) {
    throw new TypeError("rotateArrayItem requires an array");
  }
  if (!Number.isFinite(positions)) {
    throw new TypeError("rotateArrayItem positions must be a finite number");
  }
  if (this_array.length < 2) {
    return [...this_array];
  }

  const normalizedIndex = normalizeArrayIndex(this_array.length, index, false);
  const normalizedPositions = Math.trunc(positions) % this_array.length;
  if (normalizedPositions === 0) {
    return [...this_array];
  }

  const normalizedTargetIndex =
    (normalizedIndex + normalizedPositions + this_array.length) %
    this_array.length;

  return moveArrayItem(this_array, normalizedIndex, normalizedTargetIndex);
}

export const dynamicArraySignature = Symbol.for("@ares/core/DynamicArray");

export function isDynamicArray(value) {
  return Boolean(value?.[dynamicArraySignature]);
}

export class AbstractSequence {
  constructor(allowRepeat = true) {
    if (new.target === AbstractSequence) {
      throw new TypeError("AbstractSequence cannot be instantiated directly");
    }
    this.allowRepeat = allowRepeat;
  }

  _values() {
    throw new Error("AbstractSequence._values() must be implemented");
  }

  _create(_values) {
    throw new Error("AbstractSequence._create() must be implemented");
  }

  static _valuesOf(value) {
    if (value instanceof AbstractSequence) {
      return value._values();
    }
    return isIterable(value) ? Array.from(value) : [];
  }

  _combine(other, combine) {
    const ownValues = this._values();
    const otherValues = AbstractSequence._valuesOf(other);
    if (ownValues instanceof Promise || otherValues instanceof Promise) {
      return Promise.all([ownValues, otherValues]).then(([own, incoming]) =>
        this._create(combine(own, incoming)),
      );
    }
    return this._create(combine(ownValues, otherValues));
  }

  _evaluate(other, evaluate) {
    const ownValues = this._values();
    const otherValues = AbstractSequence._valuesOf(other);
    if (ownValues instanceof Promise || otherValues instanceof Promise) {
      return Promise.all([ownValues, otherValues]).then(([own, incoming]) =>
        evaluate(own, incoming),
      );
    }
    return evaluate(ownValues, otherValues);
  }

  union(other) {
    return this._combine(other, (own, incoming) => [...own, ...incoming]);
  }

  intersection(other) {
    return this._combine(other, (own, incoming) => {
      const values = new Set(incoming);
      return own.filter((value) => values.has(value));
    });
  }

  difference(other) {
    return this._combine(other, (own, incoming) => {
      const values = new Set(incoming);
      return own.filter((value) => !values.has(value));
    });
  }

  symmetricDifference(other) {
    return this._combine(other, (own, incoming) => {
      const ownValues = new Set(own);
      const incomingValues = new Set(incoming);
      return [
        ...own.filter((value) => !incomingValues.has(value)),
        ...incoming.filter((value) => !ownValues.has(value)),
      ];
    });
  }

  isSubsetOf(other) {
    return this._evaluate(other, (own, incoming) => {
      const values = new Set(incoming);
      return own.every((value) => values.has(value));
    });
  }

  isSupersetOf(other) {
    return this._evaluate(other, (own, incoming) => {
      const values = new Set(own);
      return incoming.every((value) => values.has(value));
    });
  }

  isDisjointFrom(other) {
    return this._evaluate(other, (own, incoming) => {
      const values = new Set(incoming);
      return own.every((value) => !values.has(value));
    });
  }
}

export class DynamicArray extends AbstractSequence {
  constructor(...sources) {
    super();
    this[dynamicArraySignature] = true;
    this.sources = sources;
    this.arrayOperations = [];
    this.params = [];
    this.lastResolvedArray = [];
  }

  setParam(...params) {
    this.params = params;
    return this;
  }

  filter(filter) {
    this.arrayOperations.push((a) => a.filter(filter));
    return this;
  }

  map(mapper) {
    this.arrayOperations.push((a) => a.map(mapper));
    return this;
  }

  push(pusher) {
    this.arrayOperations.push((a) => a.push(pusher));
    return this;
  }
  async pop() {
    const arr = await this.toArray();
    return arr.pop();
  }
  unshift(unshifter) {
    this.arrayOperations.push((a) => a.unshift(unshifter));
    return this;
  }

  copyWithin(target, start, end) {
    this.arrayOperations.push((a) => a.copyWithin(target, start, end));
    return this;
  }

  concat(arrays) {
    this.arrayOperations.push((a) => a.concat(...arrays));
    return this;
  }

  async join(separator) {
    return (await this.toArray()).join(separator);
  }

  slice(start, end) {
    this.arrayOperations.push((a) => a.slice(start, end));
    return this;
  }

  reverse() {
    this.arrayOperations.push((a) => a.reverse());
    return this;
  }

  async reduce(reducer, initialValue) {
    const arr = await this.toArray();
    return arr.reduce(reducer, initialValue);
  }

  async forEach(callback) {
    const arr = await this.toArray();
    return arr.forEach(callback);
  }

  async find(predicate) {
    const arr = await this.toArray();
    return arr.find(predicate);
  }

  async findIndex(predicate) {
    const arr = await this.toArray();
    return arr.findIndex(predicate);
  }

  findLast(predicate) {
    this.arrayOperations.push((a) => a.findLast(predicate));
    return this;
  }

  findLastIndex(predicate) {
    this.arrayOperations.push((a) => a.findLastIndex(predicate));
    return this;
  }

  every(predicate) {
    this.arrayOperations.push((a) => a.every(predicate));
    return this;
  }

  some(predicate) {
    this.arrayOperations.push((a) => a.some(predicate));
    return this;
  }

  includes(element) {
    this.arrayOperations.push((a) => a.includes(element));
    return this;
  }

  async indexOf(element) {
    const arr = await this.toArray();
    return arr.indexOf(element);
  }

  async lastIndexOf(element) {
    return (await this.toArray()).lastIndexOf(element);
  }

  async flatMap(callback) {
    return (await this.toArray()).flatMap(callback);
  }

  flat() {
    this.arrayOperations.push((a) => a.flat());
    return this;
  }

  fill(element, start, end) {
    this.arrayOperations.push((a) => a.fill(element, start, end));
    return this;
  }

  async first() {
    return (await this.toArray()).at(0);
  }

  async last() {
    return (await this.toArray()).at(-1);
  }

  async at(index) {
    return (await this.toArray()).at(index);
  }

  sort(comparator) {
    this.arrayOperations.push((a) => a.sort(comparator));
    return this;
  }

  splice(start, deleteCount, ...items) {
    this.arrayOperations.push((a) => a.splice(start, deleteCount, ...items));
    return this;
  }

  keys() {
    this.arrayOperations.push((a) => a.keys());
    return this;
  }

  values() {
    this.arrayOperations.push((a) => a.values());
    return this;
  }

  entries() {
    this.arrayOperations.push((a) => a.entries());
    return this;
  }

  [Symbol.iterator]() {
    return (this.lastResolvedArray ?? [])[Symbol.iterator]();
  }

  // use for await (const item of dynamicArray)
  [Symbol.asyncIterator]() {
    const promise = this.toArray();
    let i = 0;
    return {
      next: async () => {
        const arr = await promise;
        if (i < arr.length) {
          return { value: arr[i++], done: false };
        }
        return { done: true };
      },
    };
  }

  async toArray() {
    let ret = await Promise.all(
      this.sources.map((x) => {
        if (isDynamicArray(x)) {
          return x.toArray();
        }
        if (typeof x === "function") {
          return x(...(this.params ?? []));
        }

        if (isIterable(x)) {
          return Promise.resolve(Array.from(x));
        }
        return x;
      }),
    );

    ret = ret?.flat();
    for (const op of this.arrayOperations) {
      const res = op(ret);
      if (Array.isArray(res)) {
        ret = res;
      }
    }
    this.lastResolvedArray = Array.isArray(ret) ? [...ret] : [];

    return ret;
  }

  _values() {
    return this.toArray();
  }

  _create(values) {
    return new DynamicArray(values);
  }
}

export function parseJsonArrayString(this_string, defaultValue = null) {
  if (!this_string) {
    return defaultValue;
  }
  const parsed = JSON.parse(String(this_string));
  return Array.isArray(parsed) ? parsed : defaultValue;
}

export function mapArrayAsObject(
  this_iterable,
  includeConstructorName = false,
  additionalCallback = () => null
) {
  if (!isIterable(this_iterable)) {
    throw new Error("notIterableValue");
  }
  const ret = {};
  if (includeConstructorName) {
    ret["@class"] = this_iterable.constructor;
  }
  this_iterable.forEach((x, i) => {
    ret[i] = this_iterable[i];
    additionalCallback(x, i);
  });
  return ret;
}


export function indexBy(this_iterable, key, additionalCallback = () => null) {
  return this_iterable.reduce((acc, x, i) => {
    acc[x[key]] = x;
    additionalCallback(x, i);
    return acc;
  }, {});
}