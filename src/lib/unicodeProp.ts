import UnicodeTrie from 'unicode-trie';
import type { codePoint } from './utf8Parser';
import * as SegPropInfo from "./unicodeSegPropInfo";

const dataTrieURL = "/data.trie";

interface cpProp {
    getGCB(codepoint: number | codePoint): number;
    getInCB(codepoint: number | codePoint): number;
    isExtPict(codepoint: number | codePoint): boolean;
}

export class cpPropClass implements cpProp {
    private trie: UnicodeTrie | null = null;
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

        const response = await fetch(dataTrieURL);
        if (!response.ok) {
            throw new Error("Failed to fetch file");
        }

        const data = new Uint8Array(await response.arrayBuffer());
        this.trie = new UnicodeTrie(data);
        this.initialized = true;
    }

    public getGCB(codepoint: number | codePoint): number {
        if (!this.initialized || this.trie === null) {
            throw new Error("Not initialized");
        }
        if (typeof codepoint === 'object') {
            return SegPropInfo.getGCB(this.trie.get(codepoint.value.int));
        }
        return SegPropInfo.getGCB(this.trie.get(codepoint) as number);
    }

    public getInCB(codepoint: number | codePoint): number {
        if (!this.initialized || this.trie === null) {
            throw new Error("Not initialized");
        }
        if (typeof codepoint === 'object') {
            return SegPropInfo.getInCB(this.trie.get(codepoint.value.int));
        }
        return SegPropInfo.getInCB(this.trie.get(codepoint) as number);
    }

    public isExtPict(codepoint: number | codePoint): boolean {
        if (!this.initialized || this.trie === null) {
            throw new Error("Not initialized");
        }
        if (typeof codepoint === 'object') {
            return SegPropInfo.isExtPict(this.trie.get(codepoint.value.int));
        }
        return SegPropInfo.isExtPict(this.trie.get(codepoint) as number);
    }
}
