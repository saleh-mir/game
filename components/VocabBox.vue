<template>
  <div
    v-if="box"
    class="vocab-box relative flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-200 cursor-pointer w-24 h-24 hover:scale-105"
    :class="boxClasses"
    @click="handleClick"
  >
    <span class="absolute top-1 left-2 text-xs font-mono opacity-50">
      {{ box.pair.keyboardKey }}
    </span>
    <span class="text-center text-lg font-medium break-words">
      {{ box.type === 'word' ? box.pair.word : box.pair.meaning }}
    </span>
  </div>
  <div
    v-else
    class="vocab-box-empty w-24 h-24 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 opacity-0"
  />
</template>

<script setup lang="ts">
interface VocabBox {
  pair: VocabPair
  type: 'word' | 'meaning'
}

interface Props {
  box: VocabBox | null
  isSelected: boolean
  isMatching?: boolean
  isError?: boolean
}

interface VocabPair {
  id: string
  word: string
  meaning: string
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
    classes.push('matching-animation bg-green-400 dark:bg-green-600 border-green-500')
  } else if (props.isError) {
    classes.push('error-animation bg-red-100 dark:bg-red-900 border-red-500')
  } else if (props.box) {
    if (props.box.type === 'word') {
      classes.push('bg-blue-50 dark:bg-blue-950 border-blue-300 dark:border-blue-700')
      if (props.isSelected) {
        classes.push('border-yellow-400 border-4 shadow-lg shadow-yellow-400/50')
      }
    } else {
      classes.push('bg-green-50 dark:bg-green-950 border-green-300 dark:border-green-700')
      if (props.isSelected) {
        classes.push('border-yellow-400 border-4 shadow-lg shadow-yellow-400/50')
      }
    }
  }

  return classes.join(' ')
})

const handleClick = () => {
  if (props.box) {
    emit('click')
  }
}
</script>

<style scoped>
.vocab-box {
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.matching-animation {
  animation: matchSuccess 0.8s ease-in-out;
}

@keyframes matchSuccess {
  0% {
    transform: scale(1);
  }
  25% {
    transform: scale(1.1);
  }
  50% {
    transform: scale(1.15);
    opacity: 1;
  }
  100% {
    transform: scale(0.5);
    opacity: 0;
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

