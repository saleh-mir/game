<template>
  <div
    v-if="content"
    class="vocab-box relative flex flex-col items-center justify-center p-4 rounded-lg border-2 transition-all duration-200 cursor-pointer min-h-[100px] hover:scale-105"
    :class="boxClasses"
    @click="handleClick"
  >
    <span class="absolute top-1 left-2 text-xs font-mono opacity-50">
      {{ keyboardKey }}
    </span>
    <span class="text-center text-lg font-medium break-words">
      {{ content }}
    </span>
  </div>
  <div
    v-else
    class="vocab-box-empty min-h-[100px] rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 opacity-30"
  />
</template>

<script setup lang="ts">
interface Props {
  keyboardKey: string
  content: string | null
  isSelected: boolean
  type: 'word' | 'meaning'
  isMatching?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isMatching: false
})

const emit = defineEmits<{
  click: []
}>()

const boxClasses = computed(() => {
  const classes = []
  
  if (props.type === 'word') {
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
  
  if (props.isMatching) {
    classes.push('animate-pulse bg-green-400 dark:bg-green-600')
  }
  
  return classes.join(' ')
})

const handleClick = () => {
  if (props.content) {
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
</style>

