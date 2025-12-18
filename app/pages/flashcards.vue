<template>
  <ClientOnly>
    <div class="flex h-screen">
      <GameSidebar
        game-title="Flashcards"
        :is-game-started="store.isGameStarted"
        :is-sidebar-visible="store.isSidebarVisible"
        :is-game-complete="store.isGameComplete"
        :completion-score="null"
        :show-completion="false"
        @start-game="startGame"
        @reset-game="resetGame"
        @toggle-sidebar="store.toggleSidebar"
      >
        <template #instructions>
          <ul class="space-y-0.5 pl-1">
            <li>• Paste word pairs (CSV format)</li>
            <li>• Cards flip automatically</li>
            <li>• Use Space to flip manually</li>
            <li>• Arrow keys to navigate</li>
          </ul>
        </template>
      </GameSidebar>

      <main class="flex-1 p-8 overflow-auto bg-gray-50 dark:bg-gray-900 relative">
      <ClientOnly>
        <div v-if="store.isGameStarted" class="fixed top-6 right-6 z-50 flex items-center gap-3">
          <div class="px-4 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
            <span class="text-sm font-medium text-gray-700 dark:text-gray-300">📚 {{ store.currentCardIndex + 1 }} / {{ store.cards.length }}</span>
          </div>
          <UButton
            icon="i-heroicons-cog-6-tooth"
            color="neutral"
            variant="ghost"
            size="lg"
            title="Settings"
            class="hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
            @click="openSettings"
          />
        </div>
      </ClientOnly>

      <div v-if="!store.isGameStarted" class="flex items-center justify-center h-full">
        <div class="text-center space-y-4 max-w-md">
          <div class="text-6xl mb-4">🃏</div>
          <h2 class="text-3xl font-bold text-gray-900 dark:text-white mb-2">Welcome to Flashcards</h2>
          <p class="text-base text-gray-600 dark:text-gray-400">Paste your vocabulary list in the sidebar to begin studying</p>
        </div>
      </div>

      <div v-else-if="store.isGameComplete" class="flex items-center justify-center h-full">
        <div class="text-center space-y-6 max-w-md">
          <div class="text-8xl mb-4">🎉</div>
          <h2 class="text-4xl font-bold text-gray-900 dark:text-white mb-2">All Cards Reviewed</h2>
          <p class="text-base text-gray-600 dark:text-gray-400">You've completed all {{ store.cards.length }} flashcards</p>
          <div class="flex gap-4 justify-center mt-8">
            <UButton size="xl" color="primary" @click="restartFromBeginning">
              🔄 Review Again
            </UButton>
            <UButton size="xl" variant="outline" @click="resetGame">
              ← Back to Setup
            </UButton>
          </div>
        </div>
      </div>

      <div v-else class="flex flex-col items-center justify-center h-full gap-8">
        <div
          class="w-full max-w-2xl"
          @mouseenter="handleCardMouseEnter"
          @mouseleave="handleCardMouseLeave"
        >
          <FlashcardCard
            v-if="store.currentCard"
            :word="store.currentCard.word"
            :meaning="store.currentCard.meaning"
            :word-parts="store.currentCard.wordParts"
            :meaning-parts="store.currentCard.meaningParts"
            :is-flipped="store.isFlipped"
            :show-progress-bar="store.settings.showProgressBar"
            :progress-percent="progressPercent"
          />
        </div>

        <div class="w-full max-w-2xl">
          <div class="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
            <div class="flex items-center justify-between mb-3">
              <span class="text-sm font-medium text-gray-600 dark:text-gray-400">Progress</span>
              <span class="text-sm font-bold text-gray-900 dark:text-white">{{ store.progress }}%</span>
            </div>
            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
              <div 
                class="bg-gray-900 dark:bg-gray-100 h-2 rounded-full transition-all duration-300"
                :style="{ width: `${store.progress}%` }"
              />
            </div>
            <div class="mt-3 text-xs text-gray-500 dark:text-gray-400 text-center">
              {{ store.reviewedCount }} of {{ store.cards.length }} cards reviewed
            </div>
          </div>

          <div class="flex gap-3 justify-center mt-6">
            <UButton
              icon="i-heroicons-chevron-left"
              size="xl"
              variant="outline"
              :disabled="store.currentCardIndex === 0"
              @click="store.previousCard"
            >
              Previous
            </UButton>
            <UButton
              icon="i-heroicons-arrow-path"
              size="xl"
              color="primary"
              @click="toggleFlip"
            >
              Flip Card
            </UButton>
            <UButton
              trailing-icon="i-heroicons-chevron-right"
              size="xl"
              variant="outline"
              :disabled="store.currentCardIndex === store.cards.length - 1"
              @click="store.nextCard"
            >
              Next
            </UButton>
          </div>
        </div>
      </div>
      </main>

      <USlideover v-model:open="isSettingsOpen" title="Flashcard Settings" class="!w-[600px] max-w-[90vw]">
        <template #body>
          <div class="p-6 space-y-6">
            <div class="space-y-3 text-base font-semibold text-gray-900 dark:text-white border-b pb-4 mb-4 border-gray-200 dark:border-gray-700">
              Game Settings
            </div>
            <div class="space-y-3">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Display Time ({{ localSettings.flipDelayMs }}ms)
              </label>
              <input
                v-model.number="localSettings.flipDelayMs"
                type="range"
                :min="100"
                :max="5000"
                :step="100"
                class="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-gray-900 dark:accent-gray-100"
              >
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Time to display word before flipping, and time to display meaning before next card
              </p>
            </div>

            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Show Progress Bar
                </label>
                <button
                  type="button"
                  :class="[
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                    localSettings.showProgressBar ? 'bg-gray-900 dark:bg-gray-100' : 'bg-gray-200 dark:bg-gray-700'
                  ]"
                  @click="localSettings.showProgressBar = !localSettings.showProgressBar"
                >
                  <span
                    :class="[
                      'inline-block h-4 w-4 transform rounded-full bg-white dark:bg-gray-900 transition-transform',
                      localSettings.showProgressBar ? 'translate-x-6' : 'translate-x-1'
                    ]"
                  />
                </button>
              </div>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Display countdown timer until card changes
              </p>
            </div>

            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Shuffle Cards
                </label>
                <button
                  type="button"
                  :class="[
                    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors',
                    localSettings.shuffleCards ? 'bg-gray-900 dark:bg-gray-100' : 'bg-gray-200 dark:bg-gray-700'
                  ]"
                  @click="localSettings.shuffleCards = !localSettings.shuffleCards"
                >
                  <span
                    :class="[
                      'inline-block h-4 w-4 transform rounded-full bg-white dark:bg-gray-900 transition-transform',
                      localSettings.shuffleCards ? 'translate-x-6' : 'translate-x-1'
                    ]"
                  />
                </button>
              </div>
              <p class="text-xs text-gray-500 dark:text-gray-400">
                Randomize card order each time you start
              </p>
            </div>

            <div class="pt-8 space-y-6">
              <div class="text-base font-semibold text-gray-900 dark:text-white border-b pb-4 border-gray-200 dark:border-gray-700">
                Vocabulary Settings
              </div>
              <ColumnMappingSettings @close="closeSettings" />
            </div>

            <div class="flex justify-end gap-3 pt-6 border-t border-gray-200 dark:border-gray-700">
              <UButton variant="ghost" @click="closeSettings">
                Cancel
              </UButton>
              <UButton color="primary" @click="saveSettings">
                Save Settings
              </UButton>
            </div>
          </div>
        </template>
      </USlideover>
    </div>
  </ClientOnly>
</template>

<script setup lang="ts">
import { useFlashcardStore } from '~/stores/flashcard'
import GameSidebar from '~/components/GameSidebar.vue'
import FlashcardCard from '~/components/FlashcardCard.vue'

definePageMeta({
  ssr: false,
})

const store = useFlashcardStore()
const isSettingsOpen = ref(false)
const localSettings = ref({ ...store.settings })
const progressPercent = ref(0)
const progressInterval = ref<number | null>(null)

const startProgressTimer = () => {
  clearProgressTimer()
  if (!store.settings.showProgressBar) {
    progressPercent.value = 0
    return
  }

  const duration = store.settings.flipDelayMs
  progressPercent.value = duration > 0 ? (store.getActiveRemainingMs() / duration) * 100 : 0

  progressInterval.value = setInterval(() => {
    const remaining = store.getActiveRemainingMs()
    progressPercent.value = duration > 0 ? (remaining / duration) * 100 : 0

    if (remaining <= 0) {
      clearProgressTimer()
    }
  }, 50)
}

const clearProgressTimer = () => {
  if (progressInterval.value) {
    clearInterval(progressInterval.value)
    progressInterval.value = null
  }
  progressPercent.value = 0
}

const startGame = () => {
  store.initializeGame()
  store.toggleSidebar()
  nextTick(() => {
    startProgressTimer()
  })
}

const resetGame = () => {
  clearProgressTimer()
  store.resetGame()
  if (!store.isSidebarVisible) {
    store.toggleSidebar()
  }
}

const restartFromBeginning = () => {
  store.initializeGame()
  nextTick(() => {
    startProgressTimer()
  })
}

const openSettings = () => {
  localSettings.value = { ...store.settings }
  isSettingsOpen.value = true
}

const closeSettings = () => {
  isSettingsOpen.value = false
}

const saveSettings = () => {
  store.updateSettings(localSettings.value)
  closeSettings()
  nextTick(() => {
    startProgressTimer()
  })
}

const toggleFlip = () => {
  store.manualFlip()
}

const handleCardMouseEnter = () => {
  if (!store.isGameStarted || store.isGameComplete) return
  store.pause()
  clearProgressTimer()
  const duration = store.settings.flipDelayMs
  progressPercent.value = duration > 0 ? (store.getActiveRemainingMs() / duration) * 100 : 0
}

const handleCardMouseLeave = () => {
  if (!store.isGameStarted || store.isGameComplete) return
  store.resume()
  nextTick(() => {
    startProgressTimer()
  })
}

watch(() => store.currentCardIndex, () => {
  if (store.isGameStarted && !store.isGameComplete) {
    startProgressTimer()
  }
})

watch(() => store.isFlipped, () => {
  if (store.isGameStarted && !store.isGameComplete) {
    startProgressTimer()
  }
})

watch(() => store.settings.showProgressBar, () => {
  if (store.isGameStarted && !store.isGameComplete) {
    startProgressTimer()
  } else if (!store.settings.showProgressBar) {
    progressPercent.value = 0
  }
})

onMounted(() => {
  window.addEventListener('keydown', handleKeyPress)
})

onUnmounted(() => {
  clearProgressTimer()
  window.removeEventListener('keydown', handleKeyPress)
})

const handleKeyPress = (event: KeyboardEvent) => {
  if (!store.isGameStarted || store.isGameComplete) return

  // Don't intercept if modifier keys are pressed
  if (event.ctrlKey || event.metaKey || event.altKey) return

  if (event.key === ' ' || event.key === 'Spacebar') {
    event.preventDefault()
    toggleFlip()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    if (store.currentCardIndex < store.cards.length - 1) {
      store.nextCard()
    }
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    if (store.currentCardIndex > 0) {
      store.previousCard()
    }
  }
}
</script>
