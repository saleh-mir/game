import { defineStore } from 'pinia'
import { useVocabularyStore } from './vocabulary'
import type { VocabPair } from './vocabulary'

export interface CandyCrushVocabPair extends VocabPair {
  keyboardKey: string
}

interface CandyCrushVocabBox {
  pair: CandyCrushVocabPair
  type: 'word' | 'meaning'
  fallDistance?: number
  isNew?: boolean
  row?: number
}

interface CandyCrushState {
  wordQueue: CandyCrushVocabPair[]
  activeBoxes: (CandyCrushVocabBox | null)[]
  selectedWordIndex: number | null
  selectedMeaningIndex: number | null
  score: number
  isGameStarted: boolean
  matchingPairs: number[]
  errorPairs: number[]
  isSidebarVisible: boolean
  removedCount: number
  targetReplenishCount: number
  gridSize: { rows: number; cols: number }
}

const KEYBOARD_KEYS = [
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '0',
  'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
  'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';',
  'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/'
]

// Generate columns dynamically based on rows and cols
const getColumns = (rows: number, cols: number) => {
  const columns: number[][] = []
  for (let c = 0; c < cols; c++) {
    const column: number[] = []
    for (let r = 0; r < rows; r++) {
      column.push(r * cols + c)
    }
    columns.push(column)
  }
  return columns
}

export const useCandyCrushStore = defineStore('candyCrush', {
  state: (): CandyCrushState => ({
    wordQueue: [],
    activeBoxes: Array(40).fill(null),
    selectedWordIndex: null,
    selectedMeaningIndex: null,
    score: 0,
    isGameStarted: false,
    matchingPairs: [],
    errorPairs: [],
    isSidebarVisible: true,
    removedCount: 0,
    targetReplenishCount: 0,
    gridSize: { rows: 4, cols: 10 }
  }),

  persist: {
    storage: piniaPluginPersistedstate.localStorage(),
    pick: [
      'wordQueue',
      'activeBoxes',
      'score',
      'isGameStarted',
      'isSidebarVisible',
      'removedCount',
      'targetReplenishCount',
      'gridSize'
    ],
    afterHydrate: ({ store }) => {
      store.selectedWordIndex = null
      store.selectedMeaningIndex = null
      store.matchingPairs = []
      store.errorPairs = []
    },
  },

  actions: {
    initializeGame(rows: number = 4, cols: number = 10) {
      const vocabularyStore = useVocabularyStore()
      
      if (vocabularyStore.vocabPairs.length === 0) {
        return
      }

      this.gridSize = { rows, cols }
      const totalSlots = rows * cols

      // Shuffle the source list so each run feels different
      this.wordQueue = this.shuffleArray(vocabularyStore.vocabPairs).map(pair => ({
        ...pair,
        keyboardKey: ''
      }))

      this.score = 0
      this.selectedWordIndex = null
      this.selectedMeaningIndex = null
      this.isGameStarted = true
      this.removedCount = 0
      this.targetReplenishCount = Math.floor(Math.random() * 6) + 2 // Random 2-7

      // Calculate pairs needed to fill the board
      const pairsPerBoard = Math.floor(totalSlots / 2)
      const initialPairs = this.wordQueue.slice(0, pairsPerBoard)
      this.wordQueue = this.wordQueue.slice(pairsPerBoard)

      this.activeBoxes = Array(40).fill(null)

      // Create boxes for words and meanings
      const wordBoxes: CandyCrushVocabBox[] = initialPairs.map((pair, _index) => ({
        pair: { ...pair, keyboardKey: '' },
        type: 'word' as const,
        isNew: true,
        row: 0 // Will be set during distribution
      }))

      const meaningBoxes: CandyCrushVocabBox[] = initialPairs.map((pair, _index) => ({
        pair: { ...pair, keyboardKey: '' },
        type: 'meaning' as const,
        isNew: true,
        row: 0
      }))

      // Combine and shuffle all boxes
      const allBoxes = this.shuffleArray([...wordBoxes, ...meaningBoxes])

      // Fill the grid within visibility range
      allBoxes.forEach((box, index) => {
        if (index < totalSlots) {
          const r = Math.floor(index / cols)
          const c = index % cols
          const actualIndex = r * cols + c
          box.pair.keyboardKey = KEYBOARD_KEYS[actualIndex]!
          box.row = r
          this.activeBoxes[actualIndex] = box
        }
      })
    },

    shuffleArray<T>(array: T[]): T[] {
      const shuffled = [...array]
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1))
        const temp = shuffled[i]!
        shuffled[i] = shuffled[j]!
        shuffled[j] = temp
      }
      return shuffled
    },

    selectBox(index: number) {
      const box = this.activeBoxes[index]

      if (!box) return

      if (this.matchingPairs.length > 0 || this.errorPairs.length > 0) {
        return
      }

      if (box.type === 'word') {
        if (this.selectedWordIndex === index) {
          this.selectedWordIndex = null
          return
        }
        this.selectedWordIndex = index
      } else {
        if (this.selectedMeaningIndex === index) {
          this.selectedMeaningIndex = null
          return
        }
        this.selectedMeaningIndex = index
      }

      this.checkMatch()
    },

    checkMatch() {
      if (this.selectedWordIndex === null || this.selectedMeaningIndex === null) {
        return
      }

      const wordBox = this.activeBoxes[this.selectedWordIndex]
      const meaningBox = this.activeBoxes[this.selectedMeaningIndex]

      if (!wordBox || !meaningBox || wordBox.type !== 'word' || meaningBox.type !== 'meaning') {
        this.clearSelection()
        return
      }

      if (wordBox.pair.id === meaningBox.pair.id) {
        this.handleCorrectMatch()
      } else {
        this.handleIncorrectMatch()
      }
    },

    handleCorrectMatch() {
      if (this.selectedWordIndex === null || this.selectedMeaningIndex === null) return

      this.score++
      this.matchingPairs = [this.selectedWordIndex, this.selectedMeaningIndex]

      setTimeout(() => {
        if (this.selectedWordIndex === null || this.selectedMeaningIndex === null) return

        this.replaceMatchedPair(this.selectedWordIndex, this.selectedMeaningIndex)
        this.matchingPairs = []
        this.clearSelection()
      }, 800)
    },

    handleIncorrectMatch() {
      if (this.selectedWordIndex === null || this.selectedMeaningIndex === null) return

      this.errorPairs = [this.selectedWordIndex, this.selectedMeaningIndex]

      setTimeout(() => {
        this.errorPairs = []
        this.clearSelection()
      }, 600)
    },

    replaceMatchedPair(wordIndex: number, meaningIndex: number) {
      // 1. Remove the matched boxes
      this.activeBoxes[wordIndex] = null
      this.activeBoxes[meaningIndex] = null
      this.removedCount += 2

      // 2. Make boxes fall down within their columns
      this.applyFalling()

      // 3. Replenish if threshold reached
      if (this.removedCount >= this.targetReplenishCount) {
        this.replenishBoxes()
        this.removedCount = 0
        this.targetReplenishCount = Math.floor(Math.random() * 6) + 2 // New random 2-7
      }
    },

    applyFalling() {
      const { rows, cols } = this.gridSize
      const columns = getColumns(rows, cols)

      columns.forEach(columnIndices => {
        // Get the current boxes in this column with their current row index
        const columnBoxes = columnIndices.map((idx, row) => {
          const box = this.activeBoxes[idx]
          if (box) {
            return { box, currentRow: row }
          }
          return null
        })
        
        // Filter out the nulls (removed boxes)
        const remainingBoxes = columnBoxes.filter(item => item !== null)
        
        // Calculate new positions and fall distances
        const newColumn = Array(columnIndices.length).fill(null)
        
        // Fill from bottom to top
        remainingBoxes.reverse().forEach((item, i) => {
          const newRow = columnIndices.length - 1 - i
          const newIndex = columnIndices[newRow]!
          const fallDistance = newRow - item!.currentRow
          
          const box = item!.box
          box.fallDistance = fallDistance
          box.row = newRow
          box.isNew = false
          box.pair.keyboardKey = KEYBOARD_KEYS[newIndex]!
          
          newColumn[newRow] = box
        })
        
        // Update the activeBoxes
        columnIndices.forEach((idx, i) => {
          this.activeBoxes[idx] = newColumn[i]
        })
      })
    },

    replenishBoxes() {
      const { rows, cols } = this.gridSize
      const totalSlots = rows * cols

      // Find all empty slots within the visible grid
      const emptySlots = this.activeBoxes
        .map((box, idx) => (idx < totalSlots && box === null) ? idx : -1)
        .filter(idx => idx !== -1)
      
      if (emptySlots.length === 0 || this.wordQueue.length === 0) return

      // We replenish in pairs if possible
      while (emptySlots.length >= 2 && this.wordQueue.length > 0) {
        const nextPair = this.wordQueue.shift()!
        
        // Add word box
        const wordSlotIdx = Math.floor(Math.random() * emptySlots.length)
        const wordSlot = emptySlots.splice(wordSlotIdx, 1)[0]!
        const wordRow = Math.floor(wordSlot / cols)

        this.activeBoxes[wordSlot] = {
          pair: { ...nextPair, keyboardKey: KEYBOARD_KEYS[wordSlot]! },
          type: 'word',
          fallDistance: 1, // Entry animation distance
          isNew: true,
          row: wordRow
        }

        // Add meaning box
        const meaningSlotIdx = Math.floor(Math.random() * emptySlots.length)
        const meaningSlot = emptySlots.splice(meaningSlotIdx, 1)[0]!
        const meaningRow = Math.floor(meaningSlot / cols)

        this.activeBoxes[meaningSlot] = {
          pair: { ...nextPair, keyboardKey: KEYBOARD_KEYS[meaningSlot]! },
          type: 'meaning',
          fallDistance: 1, // Entry animation distance
          isNew: true,
          row: meaningRow
        }
      }
    },

    clearSelection() {
      this.selectedWordIndex = null
      this.selectedMeaningIndex = null
    },

    handleKeyPress(key: string) {
      const upperKey = key.toUpperCase()
      const keyIndex = KEYBOARD_KEYS.indexOf(upperKey)

      if (keyIndex === -1) return

      if (this.matchingPairs.length > 0 || this.errorPairs.length > 0) {
        return
      }

      if (this.activeBoxes[keyIndex]) {
        this.selectBox(keyIndex)
      }
    },

    toggleSidebar() {
      this.isSidebarVisible = !this.isSidebarVisible
    },

    resetGame() {
      this.wordQueue = []
      this.activeBoxes = Array(40).fill(null)
      this.selectedWordIndex = null
      this.selectedMeaningIndex = null
      this.score = 0
      this.isGameStarted = false
      this.matchingPairs = []
      this.errorPairs = []
      this.removedCount = 0
      this.targetReplenishCount = 0
    },

    refreshActivePairs() {
      const vocabularyStore = useVocabularyStore()
      
      // Update wordQueue
      this.wordQueue = this.wordQueue.map(item => {
        const latest = vocabularyStore.vocabPairs.find(p => p.id === item.id)
        if (latest) {
          return { ...latest, keyboardKey: item.keyboardKey }
        }
        return item
      })

      // Update activeBoxes
      this.activeBoxes = this.activeBoxes.map(box => {
        if (!box) return null
        const latest = vocabularyStore.vocabPairs.find(p => p.id === box.pair.id)
        if (latest) {
          return {
            ...box,
            pair: { ...latest, keyboardKey: box.pair.keyboardKey }
          }
        }
        return box
      })
    },

    setGridSize(rows: number, cols: number) {
      this.gridSize = { rows, cols }
    }
  },

  getters: {
    isGameComplete(): boolean {
      return this.isGameStarted &&
             this.wordQueue.length === 0 &&
             this.activeBoxes.every(box => box === null)
    }
  }
})

