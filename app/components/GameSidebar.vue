<template>
  <div>
    <ClientOnly>
      <div v-if="!isSidebarVisible" class="fixed top-6 left-6 z-50 flex items-center gap-3">
        <UButton
          icon="i-heroicons-bars-3"
          color="primary"
          variant="solid"
          size="xl"
          title="Show sidebar"
          @click="toggleSidebar"
        />
        <UButton
          icon="i-heroicons-home"
          color="neutral"
          variant="ghost"
          size="xl"
          title="Home"
          to="/"
        />
        <UButton
          :icon="colorMode.value === 'dark' ? 'i-heroicons-sun' : 'i-heroicons-moon'"
          color="neutral"
          variant="ghost"
          size="xl"
          :title="colorMode.value === 'dark' ? 'Light Mode' : 'Dark Mode'"
          @click="toggleDarkMode"
        />
      </div>
    </ClientOnly>

    <aside v-if="isSidebarVisible" class="w-80 h-screen bg-white dark:bg-gray-900 p-6 border-r border-gray-200 dark:border-gray-700 flex flex-col gap-4 overflow-y-auto">
      <div class="flex items-center justify-between mb-3">
        <h2 class="text-xl font-bold text-gray-800 dark:text-gray-100">{{ gameTitle }}</h2>
        <div class="flex items-center gap-2">
          <UButton
            icon="i-heroicons-home"
            color="neutral"
            variant="ghost"
            size="sm"
            title="Home"
            to="/"
            class="hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
          />
          <UButton
            :icon="colorMode.value === 'dark' ? 'i-heroicons-sun' : 'i-heroicons-moon'"
            color="neutral"
            variant="ghost"
            size="sm"
            :title="colorMode.value === 'dark' ? 'Light Mode' : 'Dark Mode'"
            class="hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
            @click="toggleDarkMode"
          />
          <UButton
            icon="i-heroicons-x-mark"
            color="neutral"
            variant="ghost"
            size="sm"
            title="Hide sidebar"
            class="hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
            @click="toggleSidebar"
          />
        </div>
      </div>

      <ClientOnly>
        <UTextarea
          v-model="vocabularyStore.rawInput"
          :rows="12"
          :disabled="isGameStarted"
          placeholder="Paste CSV here (word,pinyin,meaning)&#10;Example:&#10;你好,nǐ hǎo,hello&#10;再见,zàijiàn,goodbye"
          class="w-full font-mono text-sm"
        />
      </ClientOnly>

      <div class="mt-auto flex flex-col gap-4">
        <div class="flex flex-col gap-3">
          <UButton
            v-if="!isGameStarted"
            color="primary"
            size="xl"
            block
            @click="handleStartGame"
          >
            🎮 Start Game
          </UButton>
          <UButton
            v-else
            variant="outline"
            size="xl"
            block
            @click="handleResetGame"
          >
            🔄 Reset Game
          </UButton>
        </div>

        <div v-if="showCompletion && isGameComplete" class="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg text-center border border-green-300 dark:border-green-700">
          <p class="text-xl font-bold mb-1">🎉 Complete!</p>
          <p v-if="completionScore !== null" class="text-base">Score: <span class="font-bold">{{ completionScore }}</span></p>
        </div>

        <div class="text-xs text-gray-600 dark:text-gray-400 space-y-1.5 bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
          <p class="font-bold text-sm mb-1">📚 How to play:</p>
          <slot name="instructions">
            <ul class="space-y-0.5 pl-1">
              <li>• Paste word pairs (CSV format)</li>
              <li>• Start the game to begin</li>
              <li>• Practice your vocabulary!</li>
            </ul>
          </slot>
        </div>
      </div>
    </aside>
  </div>
</template>

<script setup lang="ts">
import { useVocabularyStore } from '~/stores/vocabulary'

interface Props {
  gameTitle: string
  isGameStarted: boolean
  isSidebarVisible: boolean
  isGameComplete?: boolean
  completionScore?: number | null
  showCompletion?: boolean
}

withDefaults(defineProps<Props>(), {
  isGameComplete: false,
  completionScore: null,
  showCompletion: true
})

const emit = defineEmits<{
  startGame: []
  resetGame: []
  toggleSidebar: []
}>()

const vocabularyStore = useVocabularyStore()
const colorMode = useColorMode()

watch(() => vocabularyStore.rawInput, () => {
  vocabularyStore.parseCSV()
}, { immediate: true })

const toggleDarkMode = () => {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

const toggleSidebar = () => {
  emit('toggleSidebar')
}

const handleStartGame = () => {
  emit('startGame')
}

const handleResetGame = () => {
  emit('resetGame')
}
</script>

