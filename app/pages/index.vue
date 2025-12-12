<template>
  <div class="flex h-screen">
    <aside class="w-1/3 bg-gray-100 dark:bg-gray-800 p-6 border-r border-gray-200 dark:border-gray-700 flex flex-col gap-4">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold">Vocabulary Game</h2>
        <UBadge v-if="store.isGameStarted" color="green" variant="solid" size="lg">
          Score: {{ store.score }}
        </UBadge>
      </div>
      
      <ClientOnly>
        <UTextarea
          v-model="store.rawInput"
          :rows="20"
          :disabled="store.isGameStarted"
          placeholder="Paste CSV here (word,meaning)&#10;Example:&#10;hello,hola&#10;goodbye,adiós&#10;friend,amigo"
          class="w-full"
        />
      </ClientOnly>

      <div class="flex flex-col gap-2">
        <UButton
          v-if="!store.isGameStarted"
          :disabled="!store.rawInput.trim()"
          color="primary"
          size="lg"
          block
          @click="startGame"
        >
          Start Game
        </UButton>
        <UButton
          v-else
          color="red"
          size="lg"
          block
          @click="resetGame"
        >
          Reset Game
        </UButton>
      </div>

      <div v-if="store.isGameComplete" class="p-4 bg-green-100 dark:bg-green-900 rounded-lg text-center">
        <p class="text-lg font-bold">Game Complete! 🎉</p>
        <p class="text-sm">Final Score: {{ store.score }}</p>
      </div>

      <div class="text-xs text-gray-600 dark:text-gray-400 space-y-1">
        <p><strong>How to play:</strong></p>
        <ul class="list-disc list-inside space-y-1">
          <li>Paste word pairs in CSV format</li>
          <li>Click or press keyboard keys to select</li>
          <li>Match words with their meanings</li>
          <li>Correct matches disappear and new words appear</li>
        </ul>
      </div>
    </aside>

    <main class="flex-1 p-8 overflow-auto">
      <div v-if="!store.isGameStarted" class="flex items-center justify-center h-full">
        <div class="text-center">
          <h1 class="text-4xl font-bold mb-4">Vocabulary Matching Game</h1>
          <p class="text-gray-600 dark:text-gray-400">Paste your vocabulary list and start playing!</p>
        </div>
      </div>

      <div v-else class="space-y-8">
        <div>
          <h3 class="text-lg font-semibold mb-4 text-center text-blue-600 dark:text-blue-400">Words</h3>
          <div class="grid-container">
            <div class="keyboard-row">
              <VocabBox
                v-for="(box, index) in store.activeWords.slice(0, 10)"
                :key="`word-${index}`"
                :keyboard-key="KEYBOARD_KEYS[index]"
                :content="box?.word || null"
                :is-selected="store.selectedWord === index"
                :is-matching="store.matchingPairs.includes(index)"
                :is-error="store.errorPairs.includes(index)"
                type="word"
                @click="() => store.selectBox('word', index)"
              />
            </div>
            <div class="keyboard-row keyboard-row-offset-1">
              <VocabBox
                v-for="(box, index) in store.activeWords.slice(10, 19)"
                :key="`word-${index + 10}`"
                :keyboard-key="KEYBOARD_KEYS[index + 10]"
                :content="box?.word || null"
                :is-selected="store.selectedWord === (index + 10)"
                :is-matching="store.matchingPairs.includes(index + 10)"
                :is-error="store.errorPairs.includes(index + 10)"
                type="word"
                @click="() => store.selectBox('word', index + 10)"
              />
            </div>
            <div class="keyboard-row keyboard-row-offset-2">
              <VocabBox
                v-for="(box, index) in store.activeWords.slice(19, 26)"
                :key="`word-${index + 19}`"
                :keyboard-key="KEYBOARD_KEYS[index + 19]"
                :content="box?.word || null"
                :is-selected="store.selectedWord === (index + 19)"
                :is-matching="store.matchingPairs.includes(index + 19)"
                :is-error="store.errorPairs.includes(index + 19)"
                type="word"
                @click="() => store.selectBox('word', index + 19)"
              />
            </div>
          </div>
        </div>

        <div class="border-t-4 border-gray-300 dark:border-gray-700 pt-8">
          <h3 class="text-lg font-semibold mb-4 text-center text-green-600 dark:text-green-400">Meanings</h3>
          <div class="grid-container">
            <div class="keyboard-row">
              <VocabBox
                v-for="(box, index) in store.activeMeanings.slice(0, 10)"
                :key="`meaning-${index}`"
                :keyboard-key="KEYBOARD_KEYS[index]"
                :content="box?.meaning || null"
                :is-selected="store.selectedMeaning === index"
                :is-matching="store.matchingPairs.includes(index)"
                :is-error="store.errorPairs.includes(index)"
                type="meaning"
                @click="() => store.selectBox('meaning', index)"
              />
            </div>
            <div class="keyboard-row keyboard-row-offset-1">
              <VocabBox
                v-for="(box, index) in store.activeMeanings.slice(10, 19)"
                :key="`meaning-${index + 10}`"
                :keyboard-key="KEYBOARD_KEYS[index + 10]"
                :content="box?.meaning || null"
                :is-selected="store.selectedMeaning === (index + 10)"
                :is-matching="store.matchingPairs.includes(index + 10)"
                :is-error="store.errorPairs.includes(index + 10)"
                type="meaning"
                @click="() => store.selectBox('meaning', index + 10)"
              />
            </div>
            <div class="keyboard-row keyboard-row-offset-2">
              <VocabBox
                v-for="(box, index) in store.activeMeanings.slice(19, 26)"
                :key="`meaning-${index + 19}`"
                :keyboard-key="KEYBOARD_KEYS[index + 19]"
                :content="box?.meaning || null"
                :is-selected="store.selectedMeaning === (index + 19)"
                :is-matching="store.matchingPairs.includes(index + 19)"
                :is-error="store.errorPairs.includes(index + 19)"
                type="meaning"
                @click="() => store.selectBox('meaning', index + 19)"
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
  width: 120px;
}
</style>

