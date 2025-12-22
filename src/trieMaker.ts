import sax from 'sax';
import fs from 'fs';
import UnicodeTrieBuilder from 'unicode-trie/builder.js';
import { packSegProps, GCB, SB, WB, InCB } from './lib/unicodeSegPropInfo';

import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const parser = sax.createStream(true, {});

let segTrieBuilder = new UnicodeTrieBuilder(0, -1);

const xmlFile = fs.createReadStream(path.resolve(projectRoot, "ucd.all.flat.xml"), 'utf8');
xmlFile.pipe(parser);

type SaxNode = {
    name: string;
    attributes: { [key: string]: string };
};

let insideChar = false;
let lastNode: SaxNode | null = null;
let na: string = "";
let codepointName: (string)[] = []

parser.on('opentag', (node: SaxNode) => {
    if (node.name === 'char') {
        insideChar = true;
        lastNode = node;
    }

    if (node.name === 'name-alias') {
        if (na === '' || node.attributes.type == 'abbreviation') {
            na = node.attributes.alias;
        }
    }
});

parser.on('closetag', (tag: string) => {
    if (tag === 'char') {
        const node = lastNode ?? { name: "", attributes: {} }
        const segValues = packSegProps({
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
        
        if (node.attributes.na ?? "" !== "") {
            na = node.attributes.na;
        }
        
        if ('cp' in node.attributes) {
            const codepoint = parseInt(node.attributes['cp'], 16);
            console.log(codepoint.toString(16), na);
            segTrieBuilder.set(codepoint, segValues);
            codepointName[codepoint] = na;
        } else if ('first-cp' in node.attributes) {
            const firstCP = parseInt(node.attributes['first-cp'], 16);
            const lastCP = parseInt(node.attributes['last-cp'], 16);
            segTrieBuilder.setRange(firstCP, lastCP, segValues);
            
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
    fs.writeFileSync(path.resolve(projectRoot, "public/data.trie"), segTrieBuilder.toBuffer());
    fs.writeFileSync(path.resolve(projectRoot, "public/cpName.json"), JSON.stringify({ "names": codepointName }));
});

parser.on('error', (err) => {
    console.error('Error during parsing:', err);
});
