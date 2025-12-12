<template>
  <div
    v-if="box"
    class="vocab-box relative flex flex-col items-center justify-center p-4 rounded-xl border-2 transition-all duration-200 cursor-pointer w-24 h-24 hover:scale-110 hover:shadow-lg"
    :class="boxClasses"
    @click="handleClick"
  >
    <span class="absolute top-1 left-2 text-xs font-bold font-mono opacity-60 bg-white dark:bg-gray-800 px-1 rounded">
      {{ box.pair.keyboardKey }}
    </span>
    <span class="text-center text-base font-semibold break-words leading-tight">
      {{ box.type === 'word' ? box.pair.word : box.pair.meaning }}
    </span>
  </div>
  <div
    v-else
    class="vocab-box-empty w-24 h-24 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 opacity-0"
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
    classes.push('matching-animation bg-gradient-to-br from-green-400 to-green-500 dark:from-green-500 dark:to-green-600 border-green-600 text-white shadow-xl')
  } else if (props.isError) {
    classes.push('error-animation bg-gradient-to-br from-red-100 to-red-200 dark:from-red-900 dark:to-red-800 border-red-500 shadow-xl')
  } else if (props.box) {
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

