<script lang="ts">
    import CodePointBlock from "./CodePointBlock.svelte";
    import { type codePoint } from "../utf8Parser";

    interface GraphemeClusterBlockProps {
        codepoints: codePoint[],
        type: string,
    }
    let { codepoints, type }: GraphemeClusterBlockProps = $props();

    let expanded = $state(false);

    function onclick(event: Event) {
        event.stopPropagation();
        expanded = !expanded;
    }

    let graphemeIcon = $derived(String.fromCodePoint(...codepoints.map((c) => c.value.int)));
</script>

<div
    {onclick}
    class="bg-white rounded-xl shadow-lg border-2 {expanded
        ? 'border-blue-400'
        : 'border-slate-200'} p-4 min-w-[200px] cursor-pointer hover:bg-blue-50 transition-colors"
    role="presentation"
>
    <div
        class="flex items-center justify-between {expanded
            ? 'pb-3 mb-3 border-b'
            : ''} border-slate-200"
    >
        <div class="flex items-center gap-2">
            {#if !expanded}
                <button
                    {onclick}
                    class="group relative flex items-center justify-center w-16 h-16 bg-white rounded-lg shadow-sm border-2 border-slate-200 hover:border-blue-400 hover:shadow-md transition-all duration-200 cursor-pointer"
                >
                    <span class="text-3xl select-none"
                        >{graphemeIcon || "�"}</span
                    >
                </button>
            {:else}
                <span class="text-4xl pr-2 border-r-2 border-r-slate-500"
                    >{graphemeIcon || "�"}</span
                >
            {/if}
            <div class="flex-1 flex items-center gap-3 text-sm text-slate-600">
                <span class="font-mono text-slate-400">{type}</span>
                <span class="text-slate-500">
                    {codepoints.length} codepoint{codepoints.length !== 1
                        ? "s"
                        : ""}
                </span>
            </div>
        </div>
    </div>
    <!-- Codepoints grid -->
    {#if expanded}
    <div class="space-y-2" onclick={(e) => e.stopPropagation()} role="presentation">
        <div class="flex flex-wrap gap-2">
            {#each codepoints as cp}
                <CodePointBlock codepoint={cp} />
            {/each}
        </div>
    </div>
    {/if}
</div>
