#!/usr/bin/env node
// Measures the original 512 px dog sheets and writes js/dog-motion-data.js.
// No dependencies: a minimal PNG decoder (8-bit RGBA, non-interlaced) on node:zlib.
// The output is plain measurement (paw line, ground contacts, foot points, centroid);
// motion decisions live in js/dog-motion.js. Run after any change to new-assets/*/512.
import { readFileSync, writeFileSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const FRAME = 512, ALPHA = 128, BAND = 14; // contact band: within BAND px of the paw root

export function decodePng(buffer) {
    if (buffer.readUInt32BE(0) !== 0x89504e47) throw new Error('not a PNG');
    let offset = 8, width = 0, height = 0, depth = 0, type = 0, interlace = 0; const idat = [];
    while (offset < buffer.length) {
        const length = buffer.readUInt32BE(offset), kind = buffer.toString('ascii', offset + 4, offset + 8);
        const data = buffer.subarray(offset + 8, offset + 8 + length);
        if (kind === 'IHDR') { width = data.readUInt32BE(0); height = data.readUInt32BE(4); depth = data[8]; type = data[9]; interlace = data[12]; }
        else if (kind === 'IDAT') idat.push(data);
        else if (kind === 'IEND') break;
        offset += 12 + length;
    }
    if (depth !== 8 || type !== 6 || interlace) throw new Error('expected 8-bit RGBA non-interlaced PNG');
    const raw = inflateSync(Buffer.concat(idat)), bpp = 4, stride = width * bpp, out = Buffer.alloc(height * stride);
    for (let y = 0; y < height; y++) {
        const filter = raw[y * (stride + 1)], line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
        for (let x = 0; x < stride; x++) {
            const a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = y && x >= bpp ? out[(y - 1) * stride + x - bpp] : 0;
            let value = line[x];
            if (filter === 1) value += a; else if (filter === 2) value += b; else if (filter === 3) value += (a + b) >> 1;
            else if (filter === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); value += pa <= pb && pa <= pc ? a : pb <= pc ? b : c; }
            out[y * stride + x] = value & 255;
        }
    }
    return { width, height, data: out };
}

export function measureFrame(image, column, row, pawRootY = 456) {
    const ox = column * FRAME, oy = row * FRAME, alpha = (x, y) => image.data[((oy + y) * image.width + ox + x) * 4 + 3];
    let minX = FRAME, maxX = 0, minY = FRAME, maxY = 0, sumX = 0, sumY = 0, count = 0;
    const lowest = new Int16Array(FRAME).fill(-1), highest = new Int16Array(FRAME).fill(FRAME);
    for (let y = 0; y < FRAME; y++) for (let x = 0; x < FRAME; x++) if (alpha(x, y) > ALPHA) {
        count++; sumX += x; sumY += y; lowest[x] = y; if (highest[x] === FRAME) highest[x] = y;
        if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
    }
    const cx = sumX / count, cy = sumY / count;
    // Ground contacts: runs of columns whose silhouette reaches the contact band.
    const contacts = []; let start = -1;
    for (let x = 0; x <= FRAME; x++) {
        const touching = x < FRAME && lowest[x] >= pawRootY - BAND;
        if (touching && start < 0) start = x;
        if (!touching && start >= 0) { if (x - start > 3) contacts.push([start, x - 1]); start = -1; }
    }
    // Lowest point behind and ahead of the body centre: rotation clamp keeps both above ground.
    const foot = (from, to) => { let best = [Math.round(cx), Math.round(cy)]; for (let x = from; x < to; x++) if (lowest[x] > best[1]) best = [x, lowest[x]]; return best; };
    // Trunk line: highest silhouette point over the back, behind the head and ears.
    let back = FRAME; for (let x = Math.max(0, Math.round(cx) - 110); x <= Math.min(FRAME - 1, Math.round(cx) + 10); x++) back = Math.min(back, highest[x]);
    return { backY: back, bbox: [minX, minY, maxX, maxY], centroid: [Math.round(cx), Math.round(cy)], pawLine: maxY,
        contacts, hindFoot: foot(minX, Math.round(cx)), frontFoot: foot(Math.round(cx), maxX + 1), area: count };
}

export function analyze(dog) {
    const manifest = JSON.parse(readFileSync(join(root, 'new-assets', dog, `${dog}.animations.json`), 'utf8'));
    const clips = {};
    for (const [name, clip] of Object.entries(manifest.animations)) {
        const file = join(root, 'new-assets', dog, clip.sheet), bytes = readFileSync(file), image = decodePng(bytes);
        clips[name] = { sha256: createHash('sha256').update(bytes).digest('hex'), frames: Array.from({ length: clip.frameCount },
            (_, f) => measureFrame(image, f % clip.columns, Math.floor(f / clip.columns), manifest.pivot.y)) };
    }
    return { pivot: manifest.pivot, clips };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
    const data = { schemaVersion: 1, frameSize: FRAME, contactBand: BAND, dogs: { buddy: analyze('buddy'), neet: analyze('neet') } };
    const body = `// Generated by scripts/analyze-dog-motion.mjs from new-assets/*/512 sheets. Do not edit by hand.\n` +
        `// Source-pixel measurements used by js/dog-motion.js; embedded so index.html still opens from disk.\n` +
        `const DOG_MOTION_DATA = ${JSON.stringify(data)};\n` +
        `if (typeof module !== 'undefined') module.exports = DOG_MOTION_DATA;\n`;
    writeFileSync(join(root, 'js', 'dog-motion-data.js'), body);
    console.log('wrote js/dog-motion-data.js', body.length, 'bytes');
}
