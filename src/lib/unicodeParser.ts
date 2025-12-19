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

import { utf8Char } from "./utf8Parser";
import { cpPropClass } from "./unicodeProp";
import { GCB, InCB } from "./unicodeSegPropInfo";

const unicodeProp = cpPropClass.getInstance();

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
        '[^Control CR LF]'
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

(async () => {
    await unicodeProp.initialize();
})().then(() => {
    const test = "त्रhello👩🏼‍❤️‍💋‍👨🏻";
    const res = many(withName(extendedGraphemeCluster, 'ExGC')).run(test);
    if (!res.isError) {
        console.log(JSON.stringify(res.result, null, 2));
    } else {
        console.log(res);
    }
});

