<script lang="ts">
    interface InputLineProps {
        inputValue: string,
        disabled: boolean
    }
    let { inputValue = $bindable(), disabled }: InputLineProps = $props();
</script>

<input
    class="box-border w-full p-[5px] text-base border-b-2 border-b-teal-500 focus:outline-none"
    placeholder="Enter your text here"
    bind:value={inputValue}
    {disabled}
/>
