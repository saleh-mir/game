<template>
  <div class="flex h-screen">
    <!-- Floating sidebar toggle button when sidebar is hidden -->
    <div v-if="!store.isSidebarVisible" class="fixed top-6 left-6 z-50">
      <UButton
        icon="i-heroicons-bars-3"
        color="primary"
        variant="solid"
        size="xl"
        title="Show sidebar"
        class="shadow-lg hover:shadow-xl transition-shadow"
        @click="store.toggleSidebar"
      />
    </div>

    <aside v-if="store.isSidebarVisible" class="w-80 bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 border-r border-gray-300 dark:border-gray-600 flex flex-col gap-6 shadow-xl">
      <div class="flex items-center justify-between mb-2">
        <h2 class="text-2xl font-bold text-gray-800 dark:text-gray-100">Vocabulary Game</h2>
        <UButton
          icon="i-heroicons-x-mark"
          color="gray"
          variant="ghost"
          size="md"
          title="Hide sidebar"
          class="hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
          @click="store.toggleSidebar"
        />
      </div>
      
      <UBadge v-if="store.isGameStarted" color="green" variant="solid" size="xl" class="mb-4">
        <span class="text-lg px-2 py-1">🏆 Score: {{ store.score }}</span>
      </UBadge>
      
      <ClientOnly>
        <UTextarea
          v-model="store.rawInput"
          :rows="18"
          :disabled="store.isGameStarted"
          placeholder="Paste CSV here (word,meaning)&#10;Example:&#10;hello,hola&#10;goodbye,adiós&#10;friend,amigo"
          class="w-full font-mono text-sm shadow-inner"
        />
      </ClientOnly>

      <div class="flex flex-col gap-3">
        <UButton
          v-if="!store.isGameStarted"
          :disabled="!store.rawInput.trim()"
          color="primary"
          size="xl"
          block
          class="font-semibold shadow-lg hover:shadow-xl transition-shadow"
          @click="startGame"
        >
          🎮 Start Game
        </UButton>
        <UButton
          v-else
          color="red"
          size="xl"
          block
          class="font-semibold shadow-lg hover:shadow-xl transition-shadow"
          @click="resetGame"
        >
          🔄 Reset Game
        </UButton>
      </div>

      <div v-if="store.isGameComplete" class="p-6 bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900 dark:to-green-800 rounded-xl text-center shadow-lg border-2 border-green-400 dark:border-green-600">
        <p class="text-2xl font-bold mb-2">🎉 Game Complete!</p>
        <p class="text-lg">Final Score: <span class="font-bold text-green-700 dark:text-green-300">{{ store.score }}</span></p>
      </div>

      <div class="text-sm text-gray-600 dark:text-gray-400 space-y-2 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <p class="font-bold text-base">📚 How to play:</p>
        <ul class="space-y-1.5 pl-2">
          <li>• Paste word pairs in CSV format</li>
          <li>• <span class="text-blue-600 dark:text-blue-400">Blue boxes</span> = words, <span class="text-green-600 dark:text-green-400">Green boxes</span> = meanings</li>
          <li>• Click or use keyboard keys (Q-M)</li>
          <li>• Match pairs to score points</li>
          <li>• ✅ Correct = green animation</li>
          <li>• ❌ Wrong = red shake</li>
        </ul>
      </div>
    </aside>

    <main class="flex-1 p-8 overflow-auto bg-gray-50 dark:bg-gray-900">
      <div v-if="!store.isGameStarted" class="flex items-center justify-center h-full">
        <div class="text-center space-y-4">
          <div class="text-6xl mb-4">🎮</div>
          <h2 class="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-2">Welcome to Vocabulary Game!</h2>
          <p class="text-lg text-gray-600 dark:text-gray-400">Paste your vocabulary list in the sidebar to begin</p>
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
    </main>
  </div>
</template>

<script setup lang="ts">
import { useVocabularyGameStore } from '../../stores/vocabularyGame'
import VocabBox from '../../components/VocabBox.vue'

const store = useVocabularyGameStore()

const KEYBOARD_KEYS = [
  'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
  'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L',
  'Z', 'X', 'C', 'V', 'B', 'N', 'M'
]

const startGame = () => {
  store.initializeGame()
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
  flex: 0 0 auto;
}
</style>

