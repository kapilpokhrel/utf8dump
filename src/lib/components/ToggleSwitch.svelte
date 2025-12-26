<script lang="ts">
    interface ToggleProp {
        toggleState: boolean;
        onIcon: string;
        offIcon: string;
        label: string;
    }
    let {
        toggleState = $bindable(),
        onIcon = "",
        offIcon = "",
        label = "",
    }: ToggleProp = $props();

    function onclick(event: Event) {
        event.stopPropagation();
        toggleState = !toggleState;
    }
</script>

<div class="flex items-center justify-left mt-3">
    {#if label !== ""}
        <span class="text-slate-700 font-mono text-xl pr-1">{label}: </span>
    {/if}
    <button
        {onclick}
        class="relative w-16 h-8 rounded-full transition-colors duration-300 ease-in-out {toggleState
            ? 'bg-sky-700'
            : 'bg-slate-400'}"
        aria-label="Toggle theme"
    >
        <div
            class="absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform duration-300 ease-in-out flex items-center justify-center {toggleState
                ? 'translate-x-8'
                : 'translate-x-0'}"
        >
            {toggleState ? onIcon : offIcon}
        </div>
    </button>
</div>
