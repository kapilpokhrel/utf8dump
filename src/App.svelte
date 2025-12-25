<script lang="ts">
    import * as uParser from "./lib/unicodeParser";
    import InputLine from "./lib/components/InputLine.svelte";
    import GraphemeClusterList from "./lib/components/GraphemeClusterList.svelte";
    import { onMount } from 'svelte';

    let loading = $state(true);

    let inputValue:string = $state("");
    let res = $derived(uParser.parseUnicode(inputValue));
    onMount(async () => {
        await uParser.Initialize(); 
        loading = false;
        inputValue = "4️⃣2️⃣त्रhello👩🏼‍❤️‍💋‍👨🏻";
    });


    $effect(() => {
        const res = uParser.parseUnicode(inputValue);
        if (!res.isError) {
            const result = res.result;
            uParser.addInfoToCodepoint(result);
            console.log(JSON.stringify(result, null, 2));
        } else {
            console.log(res);
        }
    })
</script>

<main>
    <div class="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-8">
      <div class="max-w-7xl mx-auto">
        <div class="mb-8">
          <h1 class="text-2xl text-slate-900 mb-2">UTF-8 and Unicode Grapheme Cluster Visualizer</h1>
          <p class="text-slate-600">Enter the desired text and click to explore graphemes → codepoints → bytes → binary</p>
        </div>
        
        <InputLine bind:inputValue={inputValue} disabled={loading} />
        {#if !res.isError}
            <GraphemeClusterList clusters={res.result} />
        {/if}
      </div>
    </div>
</main>

<style>
</style>
