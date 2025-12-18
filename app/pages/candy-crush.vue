<template>
  <ClientOnly>
    <div class="flex h-screen">
    <GameSidebar
      game-title="Candy Crush"
      :is-game-started="store.isGameStarted"
      :is-sidebar-visible="store.isSidebarVisible"
      :is-game-complete="store.isGameComplete"
      :completion-score="store.score"
      @start-game="startGame"
      @reset-game="resetGame"
      @toggle-sidebar="store.toggleSidebar"
    >
      <template #instructions>
        <ul class="space-y-0.5 pl-1">
          <li>• Paste word pairs (CSV format)</li>
          <li>• <span class="text-blue-600 dark:text-blue-400">Blue</span> = words, <span class="text-green-600 dark:text-green-400">Green</span> = meanings</li>
          <li>• Click or use keys (Q-M)</li>
          <li>• Match pairs to score</li>
        </ul>
      </template>
    </GameSidebar>

    <main class="flex-1 p-8 overflow-auto bg-gray-50 dark:bg-gray-900 relative">
      <ClientOnly>
        <div v-if="store.isGameStarted" class="fixed top-6 right-6 z-50 flex items-center gap-3">
          <UBadge color="success" variant="solid" size="lg">
            <span class="text-lg px-3 py-1">🏆 Score: {{ store.score }}</span>
          </UBadge>
          <UButton
            icon="i-heroicons-cog-6-tooth"
            color="neutral"
            variant="ghost"
            size="lg"
            title="Column Settings"
            class="hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
            @click="openSettings"
          />
        </div>

        <div v-if="!store.isGameStarted" class="flex items-center justify-center h-full">
        <div class="text-center space-y-4">
          <div class="text-6xl mb-4">🍬</div>
          <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">Welcome to Candy Crush!</h2>
          <p class="text-lg text-gray-600 dark:text-gray-400">Paste your vocabulary list in the sidebar to begin matching pairs</p>
        </div>
      </div>

      <div v-else class="flex items-center justify-center min-h-full py-8">
        <div class="w-full max-w-4xl">
          <div class="grid-container">
            <div class="keyboard-row">
              <VocabBox
                v-for="(box, index) in store.activeBoxes.slice(0, 10)"
                :key="`box-${index}`"
                :box="box"
                :is-selected="store.selectedWordIndex === index || store.selectedMeaningIndex === index"
                :is-matching="store.matchingPairs.includes(index)"
                :is-error="store.errorPairs.includes(index)"
                @click="() => store.selectBox(index)"
              />
            </div>
            <div class="keyboard-row keyboard-row-offset-1">
              <VocabBox
                v-for="(box, index) in store.activeBoxes.slice(10, 19)"
                :key="`box-${index + 10}`"
                :box="box"
                :is-selected="store.selectedWordIndex === (index + 10) || store.selectedMeaningIndex === (index + 10)"
                :is-matching="store.matchingPairs.includes(index + 10)"
                :is-error="store.errorPairs.includes(index + 10)"
                @click="() => store.selectBox(index + 10)"
              />
            </div>
            <div class="keyboard-row keyboard-row-offset-2">
              <VocabBox
                v-for="(box, index) in store.activeBoxes.slice(19, 26)"
                :key="`box-${index + 19}`"
                :box="box"
                :is-selected="store.selectedWordIndex === (index + 19) || store.selectedMeaningIndex === (index + 19)"
                :is-matching="store.matchingPairs.includes(index + 19)"
                :is-error="store.errorPairs.includes(index + 19)"
                @click="() => store.selectBox(index + 19)"
              />
            </div>
          </div>
        </div>
        </div>
      </ClientOnly>
    </main>

    <!-- Settings Slide-over -->
    <USlideover v-model:open="isSettingsOpen" title="Column Mapping Settings" class="!w-[600px] max-w-[90vw]">
      <template #body>
        <div class="p-6">
          <ColumnMappingSettings @close="closeSettings" />
        </div>
      </template>
    </USlideover>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
import { useCandyCrushStore } from '~/stores/candyCrush'
import GameSidebar from '~/components/GameSidebar.vue'
import VocabBox from '~/components/VocabBox.vue'
import ColumnMappingSettings from '~/components/ColumnMappingSettings.vue'

definePageMeta({
  ssr: false,
})

const store = useCandyCrushStore()
const isSettingsOpen = ref(false)

const openSettings = () => {
  isSettingsOpen.value = true
}

const closeSettings = () => {
  isSettingsOpen.value = false
}

const KEYBOARD_KEYS = [
  'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
  'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L',
  'Z', 'X', 'C', 'V', 'B', 'N', 'M'
]

const startGame = () => {
  store.initializeGame()
  store.toggleSidebar()
}

const resetGame = () => {
  store.resetGame()
}

onMounted(() => {
  window.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyPress)
})

const handleKeyPress = (event: KeyboardEvent) => {
  if (!store.isGameStarted) return

  // Don't intercept if modifier keys are pressed (e.g., Cmd+R, Ctrl+F)
  if (event.ctrlKey || event.metaKey || event.altKey) return

  const key = event.key.toUpperCase()
  if (KEYBOARD_KEYS.includes(key)) {
    event.preventDefault()
    store.handleKeyPress(key)
  }
}
</script>

<style scoped>
.grid-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
}

.keyboard-row {
  display: flex;
  flex-wrap: nowrap;
  gap: 0.75rem;
  justify-content: center;
  width: 100%;
}

.keyboard-row-offset-1 {
  margin-left: 2.5rem;
}

.keyboard-row-offset-2 {
  margin-left: 5rem;
}

.keyboard-row > * {
  flex: 0 0 96px;
  width: 96px !important;
  height: 96px !important;
  min-width: 96px !important;
  min-height: 96px !important;
  max-width: 96px !important;
  max-height: 96px !important;
}
</style>