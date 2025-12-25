<script lang="ts">
    interface ByteBlockProps {
        byte: number;
        type: string;
    }
    let { byte, type }: ByteBlockProps = $props();

    let expanded = $state(false);

    function onclick(event: Event) {
        event.stopPropagation();
        expanded = !expanded;
    }

    const byteHex = $derived(byte.toString(16).padStart(2, "0").toUpperCase());
    const byteBin = $derived(byte.toString(2).padStart(8, "0").toUpperCase());

    function getBitClass(index: number): string {
        let bitClass = "text-slate-700";
        if (type == "Continuation" && index < 2) {
            bitClass = "text-orange-600";
        } else if (type.startsWith("Lead-")) {
            const leadBits = parseInt(type.split("-")[1]);
            if (index < leadBits + 1) {
                bitClass = "text-blue-600";
            }
        }
        return bitClass;
    }
</script>

<div class="inline-block">
    {#if !expanded}
        <button
            {onclick}
            class="group relative flex items-center justify-center w-10 h-10 bg-slate-50 rounded-lg border border-slate-300 hover:border-green-400 hover:bg-green-50 transition-all duration-200 cursor-pointer"
        >
            <span class="text-[10px] font-mono text-slate-700">{byteHex}</span>
        </button>
    {:else}
        <div
            {onclick}
            class="bg-white rounded-lg border-2 border-green-500 p-3 min-w-[120px] cursor-pointer hover:bg-green-50 transition-colors"
            role="presentation"
        >
            <!-- Header -->
            <div
                class="flex items-center justify-between mb-2 pb-2 border-b border-slate-200"
            >
                <div class="flex items-center gap-2">
                    <span
                        class="text-xs font-mono text-slate-700 pr-2 border-r-2 border-r-slate-400"
                        >0x{byteHex}</span
                    >
                    <div class="flex flex-col">
                        <span class="text-[10px] text-slate-500 font-mono"
                            >{type}</span
                        >
                        <span class="text-[10px] text-slate-500 font-mono"
                            >{byte} Dec</span
                        >
                    </div>
                </div>
            </div>

            <div
                class="space-y-1"
                onclick={(e) => e.stopPropagation()}
                role="presentation"
            >
                <div class="font-mono text-xs flex gap-[2px] items-center justify-center">
                    {#each byteBin.split("") as bit, idx}
                        <span class={getBitClass(idx)}>{bit}</span>
                    {/each}
                </div>
            </div>
        </div>
    {/if}
</div>
