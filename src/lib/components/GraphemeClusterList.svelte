<script lang="ts">
    interface GraphemeClusterListProps {
        clusters: any[]
    }

    let { clusters }: GraphemeClusterListProps = $props();
    import * as uParser from "../unicodeParser";
    import GraphemeClusterBlock from "./GraphemeClusterBlock.svelte";
</script>

<div class="mt-[10px] space-y-3">
    {#each clusters.map((c: any) => uParser.getCodepointFromExGC(c)) as {cps, coreType}}
        <GraphemeClusterBlock codepoints={cps} type={coreType}/>
    {/each}
</div>
