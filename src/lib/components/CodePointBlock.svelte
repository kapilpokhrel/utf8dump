<script lang="ts">
    import * as uParser from "../unicodeParser";
    import { type codePoint } from "../utf8Parser";
    import { GC_NAME, SCRIPT_NAME } from "../unicodeGeneralPropInfo";
    import ByteBlock from "./ByteBlock.svelte";

    interface CodePointBlockProps {
        codepoint: codePoint;
    }
    let { codepoint }: CodePointBlockProps = $props();

    let expanded = $state(false);

    function onclick(event: Event) {
        event.stopPropagation();
        expanded = !expanded;
    }

    let icon = $derived(String.fromCodePoint(codepoint.value.int));
    const name = $derived(uParser.unicodeName.getName(codepoint));
    const gc = $derived(GC_NAME[uParser.unicodeProp.getGC(codepoint)]);
    const sc = $derived(SCRIPT_NAME[uParser.unicodeProp.getSc(codepoint)]);

    function getByteType(bytes: number[], index: number) {
        if (bytes.length === 1) {
            return 'Single'
        }
        if (index === 0) {
            return `Lead-${bytes.length}`
        } else {
            return 'Continuation'
        }
    }
</script>

<div class="inline-block">
    {#if !expanded}
        <button
            {onclick}
            class="group relative flex items-center justify-center w-12 h-12 bg-slate-50 rounded-lg border border-slate-300 hover:border-purple-400 hover:bg-purple-50 transition-all duration-200 cursor-pointer"
        >
            <span class="text-lg select-none">{icon}</span>
        </button>
    {:else}
        <div
            {onclick}
            class="bg-slate-50 rounded-lg border-2 border-purple-400 p-3 min-w-[140px] cursor-pointer hover:bg-purple-50 transition-colors"
            role="presentation"
        >
            <!-- Header -->
            <div
                class="flex items-center justify-between mb-2 pb-2 border-b border-slate-300"
            >
                <div class="flex items-center gap-2">
                    <span class="text-2xl pr-2 border-r-2 border-r-slate-400"
                        >{icon || "�"}</span
                    >
                    <div
                        class="flex flex-col pr-2 border-r-2 border-r-slate-400"
                    >
                        <span class="text-[10px] text-slate-500 font-mono"
                            >U+{codepoint.value.hex
                                .padStart(4, "0")
                                .toUpperCase()}</span
                        >
                        <span class="text-[10px] text-slate-500 font-mono"
                            >{name}</span
                        >
                    </div>
                    <div class="flex flex-col">
                        <span class="text-[10px] text-slate-500 font-mono"
                            >{gc}</span
                        >
                        <span class="text-[10px] text-slate-500 font-mono"
                            >{sc}</span
                        >
                    </div>
                </div>
            </div>

            <div
                class="space-y-2"
                onclick={(e) => e.stopPropagation()}
                role="presentation"
            >
                <div class="text-[10px] text-slate-500">
                    {codepoint.value.bytes.length} byte{codepoint.value.bytes
                        .length !== 1
                        ? "s"
                        : ""}
                </div>
                <div class="flex flex-wrap gap-1">
                    {#each codepoint.value.bytes as byte, i}
                        <ByteBlock {byte} type={getByteType(codepoint.value.bytes, i)} />
                    {/each}
                </div>
            </div>
        </div>
    {/if}
</div>
