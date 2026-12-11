/**
 * Minimal QR Code generator (byte mode, ECC level M, versions 1-6).
 * Self-contained, no dependencies. Enough for short registration codes.
 */

type Matrix = boolean[][];

function makeMatrix(size: number): Matrix {
  return Array.from({ length: size }, () => Array<boolean>(size).fill(false));
}

function setModule(
  matrix: Matrix,
  reserved: boolean[][],
  row: number,
  col: number,
  val: boolean,
  isReserved = false,
) {
  const size = matrix.length;
  if (row < 0 || row >= size || col < 0 || col >= size) return;
  matrix[row][col] = val;
  if (isReserved) reserved[row][col] = true;
}

function setModuleIfIn(
  matrix: Matrix,
  reserved: boolean[][],
  row: number,
  col: number,
  val: boolean,
) {
  const size = matrix.length;
  if (row < 0 || row >= size || col < 0 || col >= size) return;
  matrix[row][col] = val;
  reserved[row][col] = true;
}

function placeFinder(matrix: Matrix, reserved: boolean[][], row: number, col: number) {
  for (let r = 0; r <= 6; r++) {
    for (let c = 0; c <= 6; c++) {
      const on =
        r === 0 ||
        r === 6 ||
        c === 0 ||
        c === 6 ||
        (r >= 2 && r <= 4 && c >= 2 && c <= 4);
      setModule(matrix, reserved, row + r, col + c, on, true);
    }
  }
  for (let i = -1; i <= 7; i++) {
    setModuleIfIn(matrix, reserved, row - 1, col + i, false);
    setModuleIfIn(matrix, reserved, row + 7, col + i, false);
    setModuleIfIn(matrix, reserved, row + i, col - 1, false);
    setModuleIfIn(matrix, reserved, row + i, col + 7, false);
  }
}

function placeTiming(matrix: Matrix, reserved: boolean[][]) {
  const size = matrix.length;
  for (let i = 8; i < size - 8; i++) {
    const val = i % 2 === 0;
    if (!reserved[6][i]) setModule(matrix, reserved, 6, i, val, true);
    if (!reserved[i][6]) setModule(matrix, reserved, i, 6, val, true);
  }
}

const ALIGN_POS: Record<number, number[]> = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
};

function placeAlignments(matrix: Matrix, reserved: boolean[][], version: number) {
  const pos = ALIGN_POS[version] || [];
  if (pos.length === 0) return;
  for (const r of pos) {
    for (const c of pos) {
      if (
        (r <= 8 && c <= 8) ||
        (r <= 8 && c >= matrix.length - 8) ||
        (r >= matrix.length - 8 && c <= 8)
      )
        continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const on =
            Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
          setModule(matrix, reserved, r + dr, c + dc, on, true);
        }
      }
    }
  }
}

function placeDarkModule(matrix: Matrix, reserved: boolean[][], version: number) {
  setModule(matrix, reserved, version * 4 + 9, 8, true, true);
}

function reserveFormatInfo(matrix: Matrix, reserved: boolean[][]) {
  const size = matrix.length;
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      setModuleIfIn(matrix, reserved, 8, i, false);
      setModuleIfIn(matrix, reserved, i, 8, false);
    }
  }
  for (let i = 0; i < 8; i++) {
    setModuleIfIn(matrix, reserved, 8, size - 1 - i, false);
    setModuleIfIn(matrix, reserved, size - 1 - i, 8, false);
  }
  setModule(matrix, reserved, 8, 8, false, true);
}

// Galois field GF(256) for QR error correction
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 256) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a: number, b: number) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function polyMul(p: number[], q: number[]) {
  const out = Array<number>(p.length + q.length - 1).fill(0);
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      out[i + j] ^= gfMul(p[i], q[j]);
    }
  }
  return out;
}

function rsGeneratorPoly(ecLen: number) {
  let g = [1];
  for (let i = 0; i < ecLen; i++) g = polyMul(g, [1, GF_EXP[i]]);
  return g;
}

function rsCompute(data: number[], ecLen: number) {
  const gen = rsGeneratorPoly(ecLen);
  const msg = data.concat(Array<number>(ecLen).fill(0));
  for (let i = 0; i < data.length; i++) {
    const coef = msg[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        msg[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return msg.slice(data.length);
}

const CAPACITY_M: Record<
  number,
  { total: number; data: number; ec: number; groups: Array<[number, number]> }
> = {
  1: { total: 26, data: 16, ec: 10, groups: [[1, 16]] },
  2: { total: 44, data: 28, ec: 16, groups: [[1, 28]] },
  3: { total: 70, data: 44, ec: 26, groups: [[1, 44]] },
  4: { total: 100, data: 64, ec: 18, groups: [[2, 32]] },
  5: { total: 134, data: 86, ec: 24, groups: [[2, 43]] },
  6: { total: 172, data: 108, ec: 18, groups: [[2, 54]] },
};

function chooseVersion(byteLen: number) {
  for (let v = 1; v <= 6; v++) {
    const countBits = v < 10 ? 8 : 16;
    const needed = 4 + countBits + byteLen * 8;
    if (needed <= CAPACITY_M[v].data * 8) return v;
  }
  throw new Error("QR data too long");
}

function encodeData(text: string, version: number): number[] {
  const bytes = Array.from(new TextEncoder().encode(text));
  const cap = CAPACITY_M[version];
  const countBits = version < 10 ? 8 : 16;
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
  };
  pushBits(0b0100, 4); // byte mode
  pushBits(bytes.length, countBits);
  for (const b of bytes) pushBits(b, 8);
  const maxBits = cap.data * 8;
  const term = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < term; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const pad = [0xec, 0x11];
  let pi = 0;
  while (bits.length < maxBits) {
    pushBits(pad[pi % 2], 8);
    pi++;
  }
  const out: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
    out.push(v);
  }
  return out;
}

function interleaveBlocks(data: number[], version: number): number[] {
  const cap = CAPACITY_M[version];
  const { ec } = cap;
  const blocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  for (const [count, size] of cap.groups) {
    for (let i = 0; i < count; i++) {
      const block = data.slice(offset, offset + size);
      blocks.push(block);
      ecBlocks.push(rsCompute(block, ec));
      offset += size;
    }
  }
  const out: number[] = [];
  const maxData = Math.max(...blocks.map((b) => b.length));
  for (let i = 0; i < maxData; i++) for (const b of blocks) if (i < b.length) out.push(b[i]);
  for (let i = 0; i < ec; i++) for (const b of ecBlocks) if (i < b.length) out.push(b[i]);
  return out;
}

function placeData(matrix: Matrix, reserved: boolean[][], data: number[]) {
  const size = matrix.length;
  let bitIndex = 0;
  let dir = -1;
  for (let col = size - 1; col > 0; col -= 2) {
    if (col === 6) col--;
    for (let i = 0; i < size; i++) {
      const row = dir === -1 ? size - 1 - i : i;
      for (let c = 0; c < 2; c++) {
        const cc = col - c;
        if (reserved[row][cc]) continue;
        let val = false;
        if (bitIndex < data.length * 8) {
          const byte = data[Math.floor(bitIndex / 8)];
          val = ((byte >> (7 - (bitIndex % 8))) & 1) === 1;
          bitIndex++;
        }
        matrix[row][cc] = val;
      }
    }
    dir *= -1;
  }
}

const MASKS: Array<(r: number, c: number) => boolean> = [
  (r, c) => (r + c) % 2 === 0,
  (r) => r % 2 === 0,
  (_r, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function applyMask(matrix: Matrix, reserved: boolean[][], mask: number): Matrix {
  const size = matrix.length;
  const out = matrix.map((row) => row.slice());
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c] && MASKS[mask](r, c)) out[r][c] = !out[r][c];
    }
  }
  return out;
}

function formatBits(mask: number): number {
  const data = (0 << 3) | mask; // ECC level M = 00
  let bits = data << 10;
  const gen = 0x537;
  let b = bits;
  for (let i = 14; i >= 10; i--) {
    if ((b >> i) & 1) b ^= gen << (i - 10);
  }
  return ((data << 10) | b) ^ 0x5412;
}

function placeFormat(matrix: Matrix, mask: number) {
  const size = matrix.length;
  const fmt = formatBits(mask);
  const get = (i: number) => ((fmt >> i) & 1) === 1;
  const positionsA: Array<[number, number]> = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  const positionsB: Array<[number, number]> = [
    [8, size - 1], [8, size - 2], [8, size - 3], [8, size - 4], [8, size - 5], [8, size - 6], [8, size - 7], [8, size - 8],
    [size - 7, 8], [size - 6, 8], [size - 5, 8], [size - 4, 8], [size - 3, 8], [size - 2, 8], [size - 1, 8],
  ];
  for (let i = 0; i < 15; i++) {
    const val = get(14 - i);
    const [r1, c1] = positionsA[i];
    const [r2, c2] = positionsB[i];
    matrix[r1][c1] = val;
    matrix[r2][c2] = val;
  }
}

function penalty(matrix: Matrix): number {
  const size = matrix.length;
  let p = 0;
  for (let r = 0; r < size; r++) {
    let run = 1;
    for (let c = 1; c < size; c++) {
      if (matrix[r][c] === matrix[r][c - 1]) {
        run++;
        if (run === 5) p += 3;
        else if (run > 5) p++;
      } else run = 1;
    }
  }
  for (let c = 0; c < size; c++) {
    let run = 1;
    for (let r = 1; r < size; r++) {
      if (matrix[r][c] === matrix[r - 1][c]) {
        run++;
        if (run === 5) p += 3;
        else if (run > 5) p++;
      } else run = 1;
    }
  }
  let dark = 0;
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (matrix[r][c]) dark++;
  const total = size * size;
  const pct = (dark * 100) / total;
  const k = Math.floor(Math.abs(pct - 50) / 5);
  p += k * 10;
  return p;
}

export function generateQrMatrix(text: string): boolean[][] {
  const version = chooseVersion(new TextEncoder().encode(text).length);
  const size = version * 4 + 17;
  const matrix = makeMatrix(size);
  const reserved = makeMatrix(size);

  placeFinder(matrix, reserved, 0, 0);
  placeFinder(matrix, reserved, 0, size - 7);
  placeFinder(matrix, reserved, size - 7, 0);
  placeTiming(matrix, reserved);
  placeAlignments(matrix, reserved, version);
  placeDarkModule(matrix, reserved, version);
  reserveFormatInfo(matrix, reserved);

  const data = interleaveBlocks(encodeData(text, version), version);
  placeData(matrix, reserved, data);

  let best = matrix;
  let bestScore = Infinity;
  let bestMask = 0;
  for (let m = 0; m < 8; m++) {
    const masked = applyMask(matrix, reserved, m);
    placeFormat(masked, m);
    const score = penalty(masked);
    if (score < bestScore) {
      bestScore = score;
      best = masked;
      bestMask = m;
    }
  }
  placeFormat(best, bestMask);
  return best;
}

export function renderQrToCanvas(
  canvas: HTMLCanvasElement,
  text: string,
  opts?: { size?: number; margin?: number; dark?: string; light?: string },
) {
  const matrix = generateQrMatrix(text);
  const n = matrix.length;
  const margin = opts?.margin ?? 4;
  const size = opts?.size ?? 240;
  const scale = Math.max(1, Math.floor(size / (n + margin * 2)));
  const actual = scale * (n + margin * 2);
  canvas.width = actual;
  canvas.height = actual;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.fillStyle = opts?.light ?? "#ffffff";
  ctx.fillRect(0, 0, actual, actual);
  ctx.fillStyle = opts?.dark ?? "#111827";
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (matrix[r][c]) {
        ctx.fillRect((c + margin) * scale, (r + margin) * scale, scale, scale);
      }
    }
  }
}
