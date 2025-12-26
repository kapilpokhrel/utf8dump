<script lang="ts">
    import * as uParser from "./lib/unicodeParser";
    import InputLine from "./lib/components/InputLine.svelte";
    import GraphemeClusterList from "./lib/components/GraphemeClusterList.svelte";
    import ToggleSwitch from "./lib/components/ToggleSwitch.svelte";
    import { onMount } from "svelte";

    let loading = $state(true);

    let inputValue: string = $state("");
    let res = $derived(uParser.parseUnicode(inputValue));

    let toggleState = $state(false);

    onMount(async () => {
        await uParser.Initialize();
        loading = false;
        inputValue = "👩🏻‍❤️‍👨🏼🇺🇳4️⃣2️⃣श्री";

        window.addEventListener("message", () => {
            sendDataToIframe();
        });
    });
    
    function sendDataToIframe() {
        const iframe = document.getElementById("jsoncrackEmbed") as HTMLIFrameElement;

        if (iframe && toggleState && !res.isError) {
            const json = JSON.stringify(res.result, null, 2);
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
                    see the complete parser graph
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
