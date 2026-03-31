import type { codePoint } from './utf8Parser';
import cpNameURL from "../data/cpName.json.gz?url";

interface cpName {
    getName(codepoint: number | codePoint): string;
}

export class cpNameClass implements cpName {
    private db: string[] | null = null;
    private static instance: cpNameClass | null = null; // Singleton instance
    private initialized: boolean = false;

    private constructor() { }

    public static getInstance(): cpNameClass {
        if (!cpNameClass.instance) {
            cpNameClass.instance = new cpNameClass();  // Create the singleton instance if it doesn't exist
        }
        return cpNameClass.instance;
    }

    async initialize(): Promise<void> {
        if (this.initialized) return;

        const response = await fetch(
            cpNameURL,
            {
                headers: {
                    "Accept-Encoding": "gzip, br",
                }
            }
        );

        if (!response.ok) {
            throw new Error("Failed to fetch file");
        }

        let buf = await response.arrayBuffer();

        const bytes = new Uint8Array(buf);

        // gzip magic number: 1F 8B
        const isGzip = bytes.length >= 2 &&
            bytes[0] === 0x1f &&
            bytes[1] === 0x8b;

        if (isGzip) {
            const ds = new DecompressionStream("gzip");
            buf = await new Response(new Blob([buf]).stream().pipeThrough(ds)).arrayBuffer();
        }
        const nameData = JSON.parse(new TextDecoder().decode(buf));

        this.db = nameData.names;
        this.initialized = true;
    }

    public getName(codepoint: number | codePoint): string {
        if (!this.initialized || this.db === null) {
            throw new Error("Not initialized");
        }

        let cp = codepoint;
        if (typeof codepoint === 'object') {
            cp = (codepoint as codePoint).value.int;
        }

        if (this.db === null) {
            throw new Error("Not initialized");
        }
        return this.db[cp as number];
    }
}
