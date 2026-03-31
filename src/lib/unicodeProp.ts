import UnicodeTrie from 'unicode-trie';
import type { codePoint } from './utf8Parser';
import * as SegPropInfo from "./unicodeSegPropInfo";
import * as GeneralPropInfo from "./unicodeGeneralPropInfo";

import segPropTrieUrl from "../data/segProp.trie?url";
import generalPropTrieUrl from "../data/generalProp.trie?url";

interface cpProp {
    getGCB(codepoint: number | codePoint): number;
    getInCB(codepoint: number | codePoint): number;
    isExtPict(codepoint: number | codePoint): boolean;
    getGC(codepoint: number | codePoint): number;
    getBlk(codepoint: number | codePoint): number;
    getSc(codepoint: number | codePoint): number;
}

export class cpPropClass implements cpProp {
    private segPropTrie: UnicodeTrie | null = null;
    private generalPropTrie: UnicodeTrie | null = null;
    private static instance: cpPropClass | null = null; // Singleton instance
    private initialized: boolean = false;

    private constructor() { }

    public static getInstance(): cpPropClass {
        if (!cpPropClass.instance) {
            cpPropClass.instance = new cpPropClass();  // Create the singleton instance if it doesn't exist
        }
        return cpPropClass.instance;
    }

    async initialize(): Promise<void> {
        if (this.initialized) return;

        const [segResp, generalResp] = await Promise.all([fetch(segPropTrieUrl), fetch(generalPropTrieUrl)]);
        if (!segResp.ok || !generalResp.ok) {
            throw new Error("Failed to fetch file");
        }

        const segPropData = new Uint8Array(await segResp.arrayBuffer());
        this.segPropTrie = new UnicodeTrie(segPropData);
        
        const generalPropData = new Uint8Array(await generalResp.arrayBuffer());
        this.generalPropTrie = new UnicodeTrie(generalPropData);

        this.initialized = true;
    }
    
    private getIntCodepoint(codepoint: number | codePoint): number {
        if (typeof codepoint === 'object') {
            return codepoint.value.int;
        }
        return (codepoint as number);
    }

    public getGCB(codepoint: number | codePoint): number {
        if (!this.initialized || this.segPropTrie === null) {
            throw new Error("Not initialized");
        }
        const cp = this.getIntCodepoint(codepoint);
        return SegPropInfo.getGCB(this.segPropTrie.get(cp));
    }

    public getInCB(codepoint: number | codePoint): number {
        if (!this.initialized || this.segPropTrie === null) {
            throw new Error("Not initialized");
        }
        const cp = this.getIntCodepoint(codepoint);
        return SegPropInfo.getInCB(this.segPropTrie.get(cp));
    }

    public isExtPict(codepoint: number | codePoint): boolean {
        if (!this.initialized || this.segPropTrie === null) {
            throw new Error("Not initialized");
        }
        const cp = this.getIntCodepoint(codepoint);
        return SegPropInfo.isExtPict(this.segPropTrie.get(cp));
    }

    public getGC(codepoint: number | codePoint): number {
        if (!this.initialized || this.generalPropTrie === null) {
            throw new Error("Not initialized");
        }
        const cp = this.getIntCodepoint(codepoint);
        return GeneralPropInfo.getGC(this.generalPropTrie.get(cp));
    }

    public getBlk(codepoint: number | codePoint): number {
        if (!this.initialized || this.generalPropTrie === null) {
            throw new Error("Not initialized");
        }
        const cp = this.getIntCodepoint(codepoint);
        return GeneralPropInfo.getBlock(this.generalPropTrie.get(cp));
    }

    public getSc(codepoint: number | codePoint): number {
        if (!this.initialized || this.generalPropTrie === null) {
            throw new Error("Not initialized");
        }
        const cp = this.getIntCodepoint(codepoint);
        return GeneralPropInfo.getScript(this.generalPropTrie.get(cp));
    }
}
