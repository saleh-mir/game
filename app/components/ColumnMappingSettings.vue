<template>
  <div class="space-y-6">
    <!-- Header Row Toggle -->
    <div class="space-y-3">
      <h3 class="text-base font-semibold text-gray-900 dark:text-white">CSV Configuration</h3>
      <div class="flex items-center space-x-3">
        <UCheckbox
          v-model="hasHeaderRow"
          label="First row contains column headers"
          @change="handleHeaderRowToggle"
        />
      </div>
    </div>

    <!-- CSV Preview -->
    <div v-if="store.rawInput.trim()" class="space-y-3">
      <h4 class="text-base font-semibold text-gray-900 dark:text-white">CSV Preview</h4>
      <div class="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
        <div class="text-xs font-medium text-gray-600 dark:text-gray-400 mb-2 uppercase tracking-wider">First row:</div>
        <div class="font-mono text-sm bg-white dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
          {{ previewFirstRow }}
        </div>
      </div>
    </div>

    <!-- Column Mappings -->
    <div class="space-y-3">
      <h4 class="text-base font-semibold text-gray-900 dark:text-white">Column Mappings</h4>
      <div v-if="localMappings.length === 0" class="text-center py-8 text-gray-500 dark:text-gray-400">
        <div class="text-4xl mb-2">📊</div>
        <p>Paste CSV data first to configure column mappings</p>
      </div>
      <div v-else class="space-y-4">
        <div
          v-for="mapping in localMappings"
          :key="mapping.columnIndex"
          class="border border-gray-200 dark:border-gray-700 rounded-xl p-5 bg-gray-50 dark:bg-gray-800"
        >
          <div class="flex items-start space-x-4">
            <!-- Column Name -->
            <div class="flex-1 min-w-0">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Column {{ mapping.columnIndex + 1 }}
              </label>
              <input
                v-model="mapping.columnName"
                type="text"
                placeholder="Column name"
                class="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-100 focus:border-transparent transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500"
              >
            </div>

            <!-- Display In Selector -->
            <div class="flex-1 min-w-0">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Show in
              </label>
              <div class="relative">
                <select
                  v-model="mapping.displayIn"
                  class="w-full px-3 py-2 pr-10 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-100 focus:border-transparent transition-all cursor-pointer hover:border-gray-300 dark:hover:border-gray-600 appearance-none"
                >
                  <option v-for="option in displayOptions" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </option>
                </select>
                <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 dark:text-gray-400">
                  <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <!-- Order (only for meaning columns) -->
            <div v-if="mapping.displayIn === 'meaning'" class="flex-1 min-w-0">
              <label class="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Order
              </label>
              <input
                v-model.number="mapping.order"
                type="number"
                min="0"
                class="w-full px-3 py-2 text-sm border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-100 focus:border-transparent transition-all"
              >
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Preview -->
    <div v-if="localMappings.length > 0" class="space-y-3">
      <h4 class="text-base font-semibold text-gray-900 dark:text-white">Preview</h4>
      <div class="grid grid-cols-2 gap-4">
        <div class="border border-blue-200 dark:border-blue-700 rounded-xl p-5 bg-blue-50 dark:bg-blue-950/30">
          <div class="text-xs font-semibold text-blue-700 dark:text-blue-300 mb-2 uppercase tracking-wider">Word Box</div>
          <div class="text-sm font-medium text-blue-900 dark:text-blue-100">
            {{ previewWord }}
          </div>
        </div>
        <div class="border border-green-200 dark:border-green-700 rounded-xl p-5 bg-green-50 dark:bg-green-950/30">
          <div class="text-xs font-semibold text-green-700 dark:text-green-300 mb-2 uppercase tracking-wider">Meaning Box</div>
          <div class="text-sm font-medium text-green-900 dark:text-green-100 whitespace-pre-line">
            {{ previewMeaning }}
          </div>
        </div>
      </div>
    </div>

    <!-- Actions -->
    <div class="flex justify-end space-x-3 pt-6 border-t border-gray-200 dark:border-gray-700">
      <UButton variant="ghost" @click="requestClose">
        Cancel
      </UButton>
      <UButton variant="outline" @click="resetMappings">
        Reset to Default
      </UButton>
      <UButton color="primary" @click="saveMappings">
        Save Settings
      </UButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useVocabularyStore } from '~/stores/vocabulary'
interface Props {
  onClose?: () => void
}

const props = defineProps<Props>()
const emit = defineEmits<{
  close: []
}>()

const store = useVocabularyStore()
const hasHeaderRow = ref(store.hasHeaderRow)
const localMappings = ref([...store.columnMappings])

const displayOptions = [
  { label: 'Word Box', value: 'word' },
  { label: 'Meaning Box', value: 'meaning' },
  { label: 'Ignore', value: 'ignore' }
]

// Computed preview
const previewFirstRow = computed(() => {
  const lines = store.rawInput.trim().split('\n').filter(line => line.trim())
  return lines[0] || 'No data available'
})

const previewWord = computed(() => {
  const wordMappings = localMappings.value
    .filter(m => m.displayIn === 'word')
    .sort((a, b) => a.order - b.order)
  return wordMappings.map(m => m.columnName).join(' ') || 'No word columns selected'
})

const previewMeaning = computed(() => {
  const meaningMappings = localMappings.value
    .filter(m => m.displayIn === 'meaning')
    .sort((a, b) => a.order - b.order)
  return meaningMappings.map(m => m.columnName).join('\n') || 'No meaning columns selected'
})

// Methods
const handleHeaderRowToggle = () => {
  store.hasHeaderRow = hasHeaderRow.value
  store.resetColumnMappings()
  localMappings.value = [...store.columnMappings]
}

const resetMappings = () => {
  store.resetColumnMappings()
  localMappings.value = [...store.columnMappings]
}

const requestClose = () => {
  props.onClose?.()
  emit('close')
}

const saveMappings = () => {
  store.updateColumnMappings([...localMappings.value])
  requestClose()
}

// Watch for store changes
watch(() => store.columnMappings, (newMappings) => {
  localMappings.value = [...newMappings]
}, { immediate: true })

watch(() => store.rawInput, () => {
  // Re-initialize mappings when CSV input changes
  if (store.rawInput.trim() && localMappings.value.length === 0) {
    store.parseCSV()
    localMappings.value = [...store.columnMappings]
  }
})
</script>
