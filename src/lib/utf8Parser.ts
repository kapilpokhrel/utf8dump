import {
    sequenceOf,
    choice,
    many,
    fail,
    succeedWith,
} from "arcsecond";

import { u8 } from "arcsecond-binary";

const cont = u8.chain(b => {
    if (b === undefined) return fail(`Undefined Continuation byte`)
    if ((b & 0b1100_0000) !== 0b1000_0000) {
        return fail(`Invalid continuation byte 0x${b.toString(16)}`);
    }
    return succeedWith(b);
});

export interface codePoint {
    matchType: string,
    value: {
        bytes: number[],
        int: number,
        hex: string,
    }
}

function makeCodePoint(arr: number[]): codePoint {
    const strippedBytes = arr.map((elem, index) => {
        const n = arr.length;
        if (index === 0) {
            // remove leading 1 from leading byte
            // & 0x7F for one byte
            // & 0x1F for 2 byte
            // & 0x0F for 3 byte
            // & 0x07 for 4 byte
            return elem & ~(parseInt('1'.repeat(n), 2) << (8 - n));
        } else {
            // remove 10 from continuation byte
            return elem & 0x3F;
        }
    })
    
    const cp = strippedBytes.reverse().map((elem, index) => elem << 6 * index).reduce((a, b) => a | b);
    return {
        matchType: 'codepoint',
        value: {
            bytes: arr,
            int: cp,
            hex: cp.toString(16)
        }
    }
}

const oneByte = u8.chain(b =>
    (b && b <= 0x7F)
        ? succeedWith(makeCodePoint([b]))
        : fail(`Invalid 1-byte lead: ${b}`)
);

const twoByte = sequenceOf([
    u8.chain(b => {
        if (b === undefined) {
            return fail(`Undefined`);
        }
        if (b && (b & 0b1110_0000) !== 0b1100_0000) {
            return fail(`Invalid 2-byte lead: ${b}`);
        }
        return succeedWith(b);
    }),
    cont
]).map(([a, b]) => makeCodePoint([a, b]));

const threeByte = sequenceOf([
    u8.chain(b => {
        if (b === undefined) {
            return fail(`Undefined`);
        }
        if ((b & 0b1111_0000) !== 0b1110_0000)
            return fail(`Invalid 3-byte lead: ${b}`);
        return succeedWith(b);
    }),
    cont, cont
]).map(([a, b, c]) => makeCodePoint([a, b, c]));


const fourByte = sequenceOf([
    u8.chain(b => {
        if (b === undefined) {
            return fail(`Undefined`);
        }
        if ((b & 0b1111_1000) !== 0b1111_0000)
            return fail(`Invalid 4-byte lead: ${b}`);
        return succeedWith(b);
    }),
    cont, cont, cont
]).map(([a, b, c, d]) => makeCodePoint([a, b, c, d]));


export const utf8Char = choice([
    oneByte,
    twoByte,
    threeByte,
    fourByte
]);


export const utf8String = many(utf8Char);

export const plainUtf8String = utf8String.map((x) => x.map(c => c.codePoint));
