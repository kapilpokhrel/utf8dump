import sax from 'sax';
import fs from 'fs';
import UnicodeTrieBuilder from 'unicode-trie/builder.js';
import { packSegProps, GCB, SB, WB, InCB } from './lib/unicodeSegPropInfo.ts';
import { packGeneralProps, GC, BLOCK, SCRIPT } from './lib/unicodeGeneralPropInfo.ts';

import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');


const segPropTrieBuilder = new UnicodeTrieBuilder(0, 0);
const generalPropTrieBuilder = new UnicodeTrieBuilder(0, 0);
const codepointName: (string)[] = []

const xmlFile = fs.createReadStream(path.resolve(projectRoot, "ucd.all.flat.xml"), 'utf8');
const parser = sax.createStream(true, {});
xmlFile.pipe(parser);

type SaxNode = {
    name: string;
    attributes: { [key: string]: string };
};

let insideChar = false;
let lastNode: SaxNode | null = null;
let na: string = "";

parser.on('opentag', (node: SaxNode) => {
    if (node.name === 'char') {
        insideChar = true;
        lastNode = node;
    }

    if (node.name === 'name-alias' && insideChar === true) {
        if (na === '' || node.attributes.type == 'abbreviation') {
            na = node.attributes.alias;
        }
    }
});

parser.on('closetag', (tag: string) => {
    if (tag === 'char') {
        const node = lastNode ?? { name: "", attributes: {} }

        const segPropValues = packSegProps({
            gcb: GCB[node.attributes.GCB ?? 'XX'],
            incb: InCB[node.attributes.InCB ?? 'None'],
            wb: WB[node.attributes.WB ?? 'XX'],
            sb: SB[node.attributes.SB ?? 'XX'],

            Gr_Base: (node.attributes.Gr_Base ?? 'N') === 'Y',
            Gr_Ext: (node.attributes.Gr_Ext ?? 'N') === 'Y',
            Emoji: (node.attributes.Emoji ?? 'N') === 'Y',
            EPres: (node.attributes.EPres ?? 'N') === 'Y',
            EMod: (node.attributes.EMod ?? 'N') === 'Y',
            EBase: (node.attributes.EBase ?? 'N') === 'Y',
            EComp: (node.attributes.EComp ?? 'N') === 'Y',
            ExtPict: (node.attributes.ExtPict ?? 'N') === 'Y',
        });

        const generalPropValues = packGeneralProps({
            gc: GC[node.attributes.gc ?? 'XX'],
            block: BLOCK[node.attributes.blk ?? 'XX'],
            script: SCRIPT[node.attributes.sc ?? 'XX']
        })
        
        if (node.attributes.na ?? "" !== "") {
            na = node.attributes.na;
        }
        
        if ('cp' in node.attributes) {
            const codepoint = parseInt(node.attributes['cp'], 16);

            segPropTrieBuilder.set(codepoint, segPropValues);
            generalPropTrieBuilder.set(codepoint, generalPropValues);

            codepointName[codepoint] = na;
        } else if ('first-cp' in node.attributes) {
            const firstCP = parseInt(node.attributes['first-cp'], 16);
            const lastCP = parseInt(node.attributes['last-cp'], 16);

            segPropTrieBuilder.setRange(firstCP, lastCP, segPropValues);
            generalPropTrieBuilder.setRange(firstCP, lastCP, generalPropValues);
            
            const setRange = <T>(obj: {[key: number]: T} , firstIndex: number, lastIndex: number, value: T) => {
              for (let i = firstIndex; i <= lastIndex; i++) {
                obj[i] = value;
              }
            }
            setRange(codepointName, firstCP, lastCP, na);
        }

        insideChar = false;
        na = "";
    }
});

parser.on('end', () => {
    console.log('Parsing complete.');
    fs.writeFileSync(path.resolve(projectRoot, "src/data/segProp.trie"), segPropTrieBuilder.toBuffer());
    fs.writeFileSync(path.resolve(projectRoot, "src/data/generalProp.trie"), generalPropTrieBuilder.toBuffer());
    fs.writeFileSync(path.resolve(projectRoot, "src/data/cpName.json"), JSON.stringify({ "names": codepointName }));
});

parser.on('error', (err) => {
    console.error('Error during parsing:', err);
});
