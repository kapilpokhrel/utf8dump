import sax from 'sax';
import fs from 'fs';
import UnicodeTrieBuilder from 'unicode-trie/builder.js';
import { packSegProps, GCB, SB, WB, InCB } from './lib/unicodeSegPropInfo.ts';

import path from 'path';
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const parser = sax.createStream(true, {});

let trieBuilder = new UnicodeTrieBuilder();

const xmlFile = fs.createReadStream(path.resolve(projectRoot, "ucd.all.flat.xml"), 'utf8');
xmlFile.pipe(parser);

parser.on('opentag', (node) => {
    if (node.name === 'char') {
        const value = packSegProps({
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
        if ('cp' in node.attributes) {
            const codepoint = parseInt(node.attributes['cp'], 16);
            trieBuilder.set(codepoint, value);
        } else if ('first-cp' in node.attributes) {
            const firstCP = parseInt(node.attributes['first-cp'], 16);
            const lastCP = parseInt(node.attributes['last-cp'], 16);
            trieBuilder.setRange(firstCP, lastCP, value);
        }
    }
});

parser.on('end', () => {
    console.log('Parsing complete.');
    fs.writeFileSync(path.resolve(projectRoot, "public/data.trie"), trieBuilder.toBuffer());
});

parser.on('error', (err) => {
    console.error('Error during parsing:', err);
});
