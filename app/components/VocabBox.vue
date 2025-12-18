<template>
  <div
    v-if="box"
    class="vocab-box relative flex flex-col items-center justify-center p-2 rounded-xl border-2 transition-all duration-200 cursor-pointer hover:scale-110 hover:shadow-lg overflow-visible"
    :class="boxClasses"
    :style="boxStyles"
    @click="handleClick"
  >
    <span 
      class="absolute text-[10px] font-bold font-mono opacity-50 z-10 hidden sm:block"
      style="top: 4px; left: 4px;"
    >
      {{ box.pair.keyboardKey }}
    </span>
    <div 
      class="text-center font-semibold wrap-break-word leading-tight w-full px-1 flex flex-col items-center justify-center overflow-hidden"
      style="max-height: 90px;"
    >
      <template v-if="box.type === 'word'">
        <div v-if="box.pair.wordParts && box.pair.wordParts.length > 0" class="flex flex-wrap gap-x-1 justify-center items-baseline">
          <span v-for="(part, index) in box.pair.wordParts" :key="index" :style="{ fontSize: `${part.fontSize || 16}px` }">
            {{ part.text }}
          </span>
        </div>
        <div v-else class="text-base">
          {{ box.pair.word }}
        </div>
      </template>
      <template v-else>
        <div v-if="box.pair.meaningParts && box.pair.meaningParts.length > 0">
          <div v-for="(part, index) in box.pair.meaningParts" :key="index" class="leading-tight" :style="{ fontSize: `${part.fontSize || 12}px` }">
            {{ part.text }}
          </div>
        </div>
        <div v-else class="text-xs leading-tight">
          <div v-for="(line, index) in box.pair.meaning.split('\n')" :key="index">
            {{ line }}
          </div>
        </div>
      </template>
    </div>
  </div>
  <div
    v-else
    class="vocab-box-empty rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 opacity-0"
    style="width: 96px !important; height: 96px !important; min-width: 96px !important; min-height: 96px !important; max-width: 96px !important; max-height: 96px !important;"
  />
</template>

<script setup lang="ts">
interface VocabBox {
  pair: VocabPair
  type: 'word' | 'meaning'
  fallDistance?: number
  isNew?: boolean
  row?: number
}

interface Props {
  box: VocabBox | null
  isSelected: boolean
  isMatching?: boolean
  isError?: boolean
}

interface VocabPart {
  text: string
  fontSize: number
}

interface VocabPair {
  id: string
  word: string
  meaning: string
  wordParts: VocabPart[]
  meaningParts: VocabPart[]
  keyboardKey: string
}

const props = withDefaults(defineProps<Props>(), {
  isMatching: false,
  isError: false
})

const emit = defineEmits<{
  click: []
}>()

const boxClasses = computed(() => {
  const classes = []

  if (props.isMatching) {
    classes.push('matching-animation bg-gradient-to-br from-green-400 to-green-500 dark:from-green-500 dark:to-green-600 border-green-600 text-white shadow-xl')
  } else if (props.isError) {
    classes.push('error-animation bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900 dark:to-red-800 border-red-500 shadow-xl')
  } else if (props.box) {
    // Add falling class if box has fallen
    if (props.box.fallDistance && props.box.fallDistance > 0 && !props.box.isNew) {
      classes.push('falling-animation')
    } else if (props.box.isNew) {
      classes.push('new-box-animation')
    }

    if (props.box.type === 'word') {
      classes.push('bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 border-blue-400 dark:border-blue-600 text-blue-900 dark:text-blue-100 shadow-md')
      if (props.isSelected) {
        classes.push('border-yellow-400 dark:border-yellow-500 border-4 shadow-2xl shadow-yellow-400/60 scale-105')
      }
    } else {
      classes.push('bg-gradient-to-br from-green-100 to-green-200 dark:from-green-900 dark:to-green-800 border-green-400 dark:border-green-600 text-green-900 dark:text-green-100 shadow-md')
      if (props.isSelected) {
        classes.push('border-yellow-400 dark:border-yellow-500 border-4 shadow-2xl shadow-yellow-400/60 scale-105')
      }
    }
  }

  return classes.join(' ')
})

const boxStyles = computed(() => {
  const styles: Record<string, string> = {
    width: '100%',
    height: '100%',
  }

  if (props.box) {
    const fallDistance = props.box.fallDistance || 0
    const row = props.box.row || 0
    
    // Pass animation metadata via CSS variables
    const isMobile = window.innerWidth < 640
    const boxSize = isMobile ? Math.min(Math.max(80, window.innerWidth * 0.2), 120) : Math.min(120, window.innerWidth * 0.09)
    const gap = 12
    styles['--fall-distance'] = `${fallDistance * (boxSize + gap)}px`
    styles['--cascade-delay'] = `${(3 - row) * 50}ms` // Max rows is 4, so (3-row) staggers bottom-up
    styles['--fall-duration'] = `${Math.min(200 + fallDistance * 50, 400)}ms`
  }

  return styles
})

const handleClick = () => {
  if (props.box) {
    emit('click')
  }
}
</script>

<style scoped>
.matching-animation {
  animation: matchSuccess 0.8s ease-in-out;
}

@keyframes matchSuccess {
  0% { transform: scale(1); }
  25% { transform: scale(1.1); }
  50% { transform: scale(1.15); opacity: 1; }
  100% { transform: scale(0.5); opacity: 0; }
}

.falling-animation {
  animation: fall-with-gravity var(--fall-duration) cubic-bezier(0.5, 0, 0.75, 0) var(--cascade-delay) both,
             bounce-settle 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) calc(var(--fall-duration) + var(--cascade-delay)) both;
}

.new-box-animation {
  animation: slide-in-top 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) both;
}

@keyframes fall-with-gravity {
  0% {
    transform: translateY(calc(-1 * var(--fall-distance)));
    opacity: 1;
  }
  100% {
    transform: translateY(0);
    opacity: 1;
  }
}

@keyframes bounce-settle {
  0% { transform: translateY(0) scaleY(1); }
  30% { transform: translateY(5px) scaleY(0.9); }
  70% { transform: translateY(-3px) scaleY(1.05); }
  100% { transform: translateY(0) scaleY(1); }
}

@keyframes slide-in-top {
  0% {
    transform: translateY(-150%) scale(0.8);
    opacity: 0;
  }
  100% {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
}

.error-animation {
  animation: shake 0.6s ease-in-out;
}

@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-10px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(10px);
  }
}
</style>

