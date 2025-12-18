<template>
  <div class="flashcard-container">
    <div class="flashcard bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-700">
      <div v-if="showProgressBar && progressPercent > 0" class="progress-bar-container">
        <div class="progress-bar" :style="{ width: `${progressPercent}%` }" />
      </div>
      
      <Transition name="fade" mode="out-in">
        <div v-if="!isFlipped" key="word" class="flashcard-face">
          <div class="flashcard-content">
            <div class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-6 uppercase tracking-wider">Word</div>
            <div class="flex flex-wrap gap-x-3 justify-center items-baseline text-gray-900 dark:text-white">
              <template v-if="wordParts && wordParts.length > 0">
                <span v-for="(part, index) in wordParts" :key="index" :style="{ fontSize: `${part.fontSize * 3}px`, lineHeight: 1.2 }">
                  {{ part.text }}
                </span>
              </template>
              <template v-else>
                <div class="text-6xl font-bold">
                  {{ word }}
                </div>
              </template>
            </div>
          </div>
        </div>
        
        <div v-else key="meaning" class="flashcard-face">
          <div class="flashcard-content">
            <div class="text-xs font-medium text-gray-500 dark:text-gray-400 mb-6 uppercase tracking-wider">Meaning</div>
            <div class="flex flex-col items-center text-gray-900 dark:text-white">
              <template v-if="meaningParts && meaningParts.length > 0">
                <div v-for="(part, index) in meaningParts" :key="index" :style="{ fontSize: `${part.fontSize * 3}px`, lineHeight: 1.2 }">
                  {{ part.text }}
                </div>
              </template>
              <template v-else>
                <div class="text-4xl font-semibold whitespace-pre-line">
                  {{ meaning }}
                </div>
              </template>
            </div>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<script setup lang="ts">
interface VocabPart {
  text: string
  fontSize: number
}

interface Props {
  word: string
  meaning: string
  wordParts?: VocabPart[]
  meaningParts?: VocabPart[]
  isFlipped: boolean
  showProgressBar: boolean
  progressPercent: number
}

defineProps<Props>()
</script>

<style scoped>
.flashcard-container {
  width: 100%;
  max-width: 700px;
  aspect-ratio: 5 / 3;
}

.flashcard {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 1.25rem;
  overflow: hidden;
}

.progress-bar-container {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: transparent;
  z-index: 10;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(to right, #3b82f6, #2563eb);
  transition: width 0.1s linear;
}

:global(.dark) .progress-bar {
  background: linear-gradient(to right, #60a5fa, #3b82f6);
}

.flashcard-face {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4rem;
}

.flashcard-content {
  text-align: center;
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.fade-enter-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.fade-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 640px) {
  .flashcard-face {
    padding: 2.5rem;
  }
  
  .flashcard-content .text-6xl {
    font-size: 3rem;
  }
  
  .flashcard-content .text-4xl {
    font-size: 2rem;
  }
}
</style>

