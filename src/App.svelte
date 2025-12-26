<script lang="ts">
    import * as uParser from "./lib/unicodeParser";
    import InputLine from "./lib/components/InputLine.svelte";
    import GraphemeClusterList from "./lib/components/GraphemeClusterList.svelte";
    import ToggleSwitch from "./lib/components/ToggleSwitch.svelte";
    import { onMount } from "svelte";

    let loading = $state(true);

    let inputValue: string = $state("");
    let res = $derived(uParser.parseUnicode(inputValue));
    let filledRes = $derived.by(() => {
        if (!res.isError) {
            const copied_res = JSON.parse(JSON.stringify(res));
            uParser.addInfoToResult(copied_res.result);
            return copied_res;
        } else {
            return {};
        }
    });

    let toggleState = $state(false);

    onMount(async () => {
        await uParser.Initialize();
        loading = false;
        inputValue = String.fromCodePoint(...[0x1f469, 0x1f3fb, 0x200d, 0x2764, 0xfe0f, 0x200d, 0x1f468, 0x1f3fc, 0x1f1fa, 0x1f1f3, 0x34, 0xfe0f, 0x20e3, 0x32, 0xfe0f, 0x20e3, 0x936, 0x94d, 0x930, 0x940]);

        window.addEventListener("message", () => {
            sendDataToIframe();
        });
    });
    
    function sendDataToIframe() {
        const iframe = document.getElementById("jsoncrackEmbed") as HTMLIFrameElement;

        if (iframe && toggleState && !res.isError) {
            const json = JSON.stringify(filledRes);
            if (iframe.contentWindow !== null) {
                iframe.contentWindow.postMessage(
                    {
                        json,
                    },
                    "*",
                );
            }
        }
    }
    
    $effect(sendDataToIframe);
</script>

<main>
    <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
        <div class="max-w-7xl mx-auto">
            <div class="mb-8">
                <h1 class="text-3xl text-slate-900 mb-3">
                    UTF-8 and Unicode Grapheme Cluster Visualizer
                </h1>
                <p class="text-slate-600">
                    Enter the desired text and click to explore graphemes →
                    codepoints → bytes → binary
                </p>
                <p class="text-slate-600">
                    Or, use the following toggle switch to enable nerd mode to
                    see the complete parser information 
                </p>
                <ToggleSwitch
                    label={"Nerd Mode"}
                    bind:toggleState
                    onIcon={"🤓"}
                    offIcon={"👦"}
                />
            </div>

            <InputLine bind:inputValue disabled={loading} />
            {#if !res.isError}
                <div class:hidden={toggleState}>
                    <GraphemeClusterList clusters={res.result} />
                </div>
                <iframe
                    title="json_crack_graph_view"
                    id="jsoncrackEmbed"
                    src="https://jsoncrack.com/widget"
                    class="mt-[10px] max-h-[80vh] aspect-[16/10] w-full h-full border-0"
                    class:hidden={!toggleState}
                ></iframe>
            {/if}
        </div>
    </div>
</main>

<style>
</style>
