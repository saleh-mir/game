<template>
  <div class="flex h-screen">
    <aside class="w-1/3 bg-gray-100 dark:bg-gray-800 p-6 border-r border-gray-200 dark:border-gray-700">
      <ClientOnly>
        <UTextarea
          v-model="textContent"
          :rows="30"
          placeholder="Type here..."
          class="w-full h-full"
          size="xl"
        />
      </ClientOnly>
    </aside>
    <main class="flex-1 flex items-center justify-center p-8">
      <h1 class="text-4xl font-bold">The Candy Crush Game</h1>
    </main>
  </div>
</template>

<script setup lang="ts">
const textContent = ref('')
</script>

