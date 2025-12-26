import {
    Parser,
    sequenceOf,
    choice,
    fail,
    succeedWith,
    either,
    lookAhead,
    many,
    many1,
} from "arcsecond";

import { utf8Char, type codePoint } from "./utf8Parser";
import { cpPropClass } from "./unicodeProp";
import { cpNameClass } from "./unicodeName";
import { GCB, InCB } from "./unicodeSegPropInfo";
import { GC_NAME, BLOCK_NAME, SCRIPT_NAME } from "./unicodeGeneralPropInfo";

export const unicodeProp = cpPropClass.getInstance();
export const unicodeName = cpNameClass.getInstance();

const not = (parser: Parser<any>, name: string): Parser<typeof utf8Char> => either(lookAhead(parser))
    .chain(result => {
        if (result === undefined || result.isError) {
            return utf8Char;
        } else {
            console.log(result);
            return fail(`Expected not ${name}, found ${result.value}`);
        }
    });

const withName = (parser: Parser<any>, name: string) => {
    return parser.map(result => {
        return {
            matchType: name,
            value: result
        };
    })
}

const gcb = (type: number) => utf8Char
    .chain(c => {
        if (unicodeProp.getGCB(c) === type) {
            return succeedWith(c);
        }
        return fail(`Expected Control Character, got ${c.codePoint}`)
    });

const inCB = (type: number) => utf8Char
    .chain(c => {
        if (unicodeProp.getInCB(c) === type) {
            return succeedWith(c);
        }
        return fail(`Expected Control Character, got ${c.codePoint}`)
    });

const extPict = utf8Char
    .chain(c => {
        if (unicodeProp.isExtPict(c)) {
            return succeedWith(c);
        }
        return fail(`Expected Control Character, got ${c.codePoint}`)
    });

const crlf = choice([
    withName(sequenceOf([gcb(GCB.CR), gcb(GCB.LF)]), 'CR LF'),
    withName(gcb(GCB.CR), 'CR'),
    withName(gcb(GCB.LF), 'LF'),
]);


const riSequence = sequenceOf([withName(gcb(GCB.RI), 'RI'), withName(gcb(GCB.RI), 'RI')]);

const hungal = choice([
    withName(sequenceOf([
        withName(many(gcb(GCB.L)), 'L*'),
        withName(choice([
            withName(many1(gcb(GCB.V)), 'V+'),
            withName(sequenceOf([withName(gcb(GCB.LV), 'LV'), withName(many(gcb(GCB.V)), 'V*')]), 'LV V*'),
            withName(gcb(GCB.LVT), 'LVT'),
        ]), '(V+ | LV V* | LVT) T*'),
        withName(many(gcb(GCB.T)), 'T*'),
    ]), 'L* (V+ | LV V* | LVT) T*'),
    withName(many1(gcb(GCB.L)), 'L+'),
    withName(many1(gcb(GCB.T)), 'T+'),
]);

const postcore = choice([
    withName(gcb(GCB.EX), 'Extend'),
    withName(gcb(GCB.ZWJ), 'ZWJ'),
    withName(gcb(GCB.SM), 'SpacingMark'),
]);
const precore = withName(gcb(GCB.PP), 'Prepend');


// Equivalent to regex: \p{InCB=Consonant} ([\p{InCB=Extend} \p{InCB=Linker}]* \p{InCB=Linker} [\p{InCB=Extend} \p{InCB=Linker}]* \p{InCB=Consonant})+
const conjunctCluster = sequenceOf([
    withName(inCB(InCB.Consonant), 'InCB=Consonant'),
    withName(many1(sequenceOf([
        withName(many(inCB(InCB.Extend)), '[InCB=Extend]*'),
        withName(inCB(InCB.Linker), 'InCB=Linker'),
        withName(many(choice([inCB(InCB.Extend), inCB(InCB.Linker)])), '[InCB=Extend InCB=Linker]*'),
        withName(inCB(InCB.Consonant), 'InCB=Consonant'),
    ])), '([InCB=Extend]* InCB=Linker [InCB=Extend InCB=Linker]* InCB=Consonant)+')
]);

const xpictoSequence = sequenceOf([
    withName(extPict, 'Extended_Pictographic'),
    withName(many(sequenceOf([
        withName(many(gcb(GCB.EX)), 'Extend*'),
        withName(gcb(GCB.ZWJ), 'ZWJ'),
        withName(extPict, 'Extended_Pictographic'),
    ])), '(Extend* ZWJ \p{Extended_Pictographic})*')
]);

const core = choice([
    withName(hungal, 'hungal-syllable'),
    withName(riSequence, 'RI-Sequence'),
    withName(xpictoSequence, 'xpicto-sequence'),
    withName(conjunctCluster, 'conjunctCluster'),
    withName(
        not(choice([gcb(GCB.CN), gcb(GCB.CR), gcb(GCB.LF)]), "Not Control | CR | LF"),
        '[Non-Control CR LF]'
    )
]);

const extendedGraphemeCluster = choice([
    withName(crlf, 'CRLF'),
    withName(gcb(GCB.CN), 'Control'),
    withName(sequenceOf([
        withName(many(precore), 'precore*'),
        withName(core, 'core'),
        withName(many(postcore), 'postcore*'),
    ]), 'crlf|Control|precore* core postcore*')
]);

export function getCodepointFromExGC(data: any): { cps: codePoint[], coreType: string} {
    const cps: codePoint[] = [];
    let coreType = '';
    function extractCps(obj: any) {
        if (Array.isArray(obj)) {
            for (const item of obj) {
                extractCps(item);
            }
        } else if (typeof obj === 'object' && obj !== null) {
            const matchtype = obj.matchType ?? '';
            if (matchtype === 'codepoint' && obj.value && obj.value !== undefined) {
                cps.push(obj)
            } else {
                if (matchtype === 'core' && obj.value && obj.value !== undefined) {
                    coreType = obj.value.matchType;
                }
                extractCps(obj.value);
            }
        }

    }
    extractCps(data);
    return {
        cps: cps,
        coreType: coreType
    }
}

export function addInfoToResult(data: any) {
    if (Array.isArray(data)) {
        for (const item of data) {
            addInfoToResult(item);
        }
    } else if (typeof data === 'object' && data !== null) {
        const matchtype = data.matchType ?? '';
        if (matchtype === 'codepoint' && data.value && data.value !== undefined) {
            const name = unicodeName.getName(data.value.int);
            const gc = unicodeProp.getGC(data.value.int);
            const blk = unicodeProp.getBlk(data.value.int);
            const sc = unicodeProp.getSc(data.value.int);
            data.value.bytes = `[${data.value.bytes.map((b:number) => b.toString(16).toUpperCase()).join(", ")}]`;
            data.value['glyph'] = String.fromCodePoint(data.value.int);
            data.value['name'] = name;
            data.value['General-Category'] = GC_NAME[gc];
            data.value['Block'] = BLOCK_NAME[blk];
            data.value['Script'] = SCRIPT_NAME[sc];
        } else {
            if (matchtype === 'ExtendedGraphemeCluster') {
                data.value['ligature'] = String.fromCodePoint(...getCodepointFromExGC(data).cps.map((c: codePoint) => c.value.int));
            }
            addInfoToResult(data.value);
        }
    }
}

export async function Initialize() {
    await unicodeProp.initialize();
    await unicodeName.initialize();
}

export function parseUnicode(text: string)  {
    return many(withName(extendedGraphemeCluster, 'ExtendedGraphemeCluster')).run(text);
}
