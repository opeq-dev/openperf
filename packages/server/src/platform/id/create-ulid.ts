const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

const TAIL_LIMIT = 1024;

const tails = Array.from(
  { length: TAIL_LIMIT },
  (_, value) => `${ALPHABET[value >> 5]}${ALPHABET[value & 31]}`,
);

const random = new Uint8Array(16);
const digits = new Uint8Array(14);
let time = 0;
let head = "";
let tail = 0;

const encodeHead = () => {
  const stamp = Array.from(
    { length: 10 },
    (_, index) => ALPHABET[Math.floor(time / 32 ** (9 - index)) % 32],
  );

  head = `${stamp.join("")}${Array.from(digits, (digit) => ALPHABET[digit]).join("")}`;
};

const carry = () => {
  let index = digits.length - 1;

  while (index >= 0 && digits[index] === 31) {
    digits[index] = 0;
    index -= 1;
  }

  if (index >= 0) {
    digits[index] = (digits[index] ?? 0) + 1;
  }
};

export const createUlid = () => {
  const now = Date.now();

  if (now > time) {
    time = now;
    crypto.getRandomValues(random);

    for (let index = 0; index < digits.length; index += 1) {
      digits[index] = (random[index] ?? 0) & 31;
    }

    tail = (((random[14] ?? 0) << 8) | (random[15] ?? 0)) & (TAIL_LIMIT - 1);
    encodeHead();
  } else if (tail === TAIL_LIMIT - 1) {
    tail = 0;
    carry();
    encodeHead();
  } else {
    tail += 1;
  }

  return `${head}${tails[tail]}`;
};
