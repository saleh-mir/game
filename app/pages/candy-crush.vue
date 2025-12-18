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

    <main class="flex-1 p-4 sm:p-8 overflow-auto bg-gray-50 dark:bg-gray-900 relative">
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

        <div v-if="!store.isGameStarted" class="flex items-end justify-center h-full pb-20">
        <div class="text-center space-y-4">
          <div class="text-6xl mb-4">🍬</div>
          <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">Welcome to Candy Crush!</h2>
          <p class="text-lg text-gray-600 dark:text-gray-400">Paste your vocabulary list in the sidebar to begin matching pairs</p>
        </div>
      </div>

      <div v-else class="flex items-end justify-center min-h-full pt-8 pb-16 overflow-hidden">
        <div class="w-full max-w-[95vw]">
          <div class="grid-layout">
            <div v-for="(column, colIdx) in columns" :key="colIdx" class="grid-column">
              <div v-for="slotIdx in column" :key="slotIdx" class="grid-slot">
                <VocabBox
                  v-if="store.activeBoxes[slotIdx]"
                  :key="store.activeBoxes[slotIdx]?.pair.id + '-' + store.activeBoxes[slotIdx]?.type"
                  :box="store.activeBoxes[slotIdx]"
                  :is-selected="store.selectedWordIndex === slotIdx || store.selectedMeaningIndex === slotIdx"
                  :is-matching="store.matchingPairs.includes(slotIdx)"
                  :is-error="store.errorPairs.includes(slotIdx)"
                  @click="() => store.selectBox(slotIdx)"
                />
              </div>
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

// Responsive grid dimensions
const rows = ref(4)
const cols = ref(10)

const updateGridDimensions = () => {
  const width = window.innerWidth
  let newCols, newRows
  if (width < 640) { // Mobile
    newCols = 4
    newRows = 5
  } else if (width < 1024) { // Tablet
    newCols = 8
    newRows = 4
  } else { // Desktop
    newCols = 10
    newRows = 4
  }

  if (newCols !== cols.value || newRows !== rows.value) {
    cols.value = newCols
    rows.value = newRows
    if (store.isGameStarted) {
      store.setGridSize(newRows, newCols)
    }
  }
}

const columns = computed(() => {
  const result: number[][] = []
  for (let c = 0; c < cols.value; c++) {
    const column: number[] = []
    for (let r = 0; r < rows.value; r++) {
      column.push(r * cols.value + c)
    }
    result.push(column)
  }
  return result
})

const openSettings = () => {
  isSettingsOpen.value = true
}

const closeSettings = () => {
  isSettingsOpen.value = false
}

const KEYBOARD_KEYS = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '0',
  'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
  'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';',
  'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/'
]

const startGame = () => {
  updateGridDimensions()
  store.initializeGame(rows.value, cols.value)
  store.toggleSidebar()
}

const resetGame = () => {
  store.resetGame()
}

onMounted(() => {
  updateGridDimensions()
  window.addEventListener('resize', updateGridDimensions)
  window.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateGridDimensions)
  window.removeEventListener('keydown', handleKeyPress)
})

const handleKeyPress = (event: KeyboardEvent) => {
  if (!store.isGameStarted) return

  // Don't intercept if modifier keys are pressed (e.g., Cmd+R, Ctrl+F)
  if (event.ctrlKey || event.metaKey || event.altKey) return

  const key = event.key.toUpperCase()
  
  // Handle keys that might not be just upper letters (numbers, symbols)
  let pressedKey = key
  if (event.key === ';') pressedKey = ';'
  if (event.key === ',') pressedKey = ','
  if (event.key === '.') pressedKey = '.'
  if (event.key === '/') pressedKey = '/'

  if (KEYBOARD_KEYS.includes(pressedKey)) {
    event.preventDefault()
    store.handleKeyPress(pressedKey)
  }
}
</script>

<style scoped>
.grid-layout {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  width: 100%;
}

.grid-column {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.grid-slot {
  width: clamp(80px, 20vw, 120px);
  height: clamp(80px, 20vw, 120px);
  position: relative;
}

.grid-slot > * {
  width: 100% !important;
  height: 100% !important;
}

/* Ensure boxes that are moving have a nice transition */
.vocab-box {
  z-index: 1;
}
</style>