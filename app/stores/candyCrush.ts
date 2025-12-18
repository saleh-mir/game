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
}

const KEYBOARD_KEYS = [
  'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
  'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L',
  'Z', 'X', 'C', 'V', 'B', 'N', 'M'
]

// Column definitions for falling logic
const COLUMNS = [
  [0, 10, 19], // Q, A, Z
  [1, 11, 20], // W, S, X
  [2, 12, 21], // E, D, C
  [3, 13, 22], // R, F, V
  [4, 14, 23], // T, G, B
  [5, 15, 24], // Y, H, N
  [6, 16, 25], // U, J, M
  [7, 17],     // I, K
  [8, 18],     // O, L
  [9]          // P
]

export const useCandyCrushStore = defineStore('candyCrush', {
  state: (): CandyCrushState => ({
    wordQueue: [],
    activeBoxes: Array(26).fill(null),
    selectedWordIndex: null,
    selectedMeaningIndex: null,
    score: 0,
    isGameStarted: false,
    matchingPairs: [],
    errorPairs: [],
    isSidebarVisible: true,
    removedCount: 0,
    targetReplenishCount: 0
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
      'targetReplenishCount'
    ],
    afterHydrate: ({ store }) => {
      store.selectedWordIndex = null
      store.selectedMeaningIndex = null
      store.matchingPairs = []
      store.errorPairs = []
    },
  },

  actions: {
    initializeGame() {
      const vocabularyStore = useVocabularyStore()
      
      if (vocabularyStore.vocabPairs.length === 0) {
        return
      }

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

      // We have 26 slots total (Q-M). Each vocab pair needs 2 slots (word + meaning).
      const pairsPerBoard = Math.floor(KEYBOARD_KEYS.length / 2)
      const initialPairs = this.wordQueue.slice(0, pairsPerBoard)
      this.wordQueue = this.wordQueue.slice(pairsPerBoard)

      this.activeBoxes = Array(26).fill(null)

      // Create boxes for words and meanings
      const wordBoxes: CandyCrushVocabBox[] = initialPairs.map((pair, _index) => ({
        pair: { ...pair, keyboardKey: '' }, // Will be set based on grid position
        type: 'word' as const
      }))

      const meaningBoxes: CandyCrushVocabBox[] = initialPairs.map((pair, _index) => ({
        pair: { ...pair, keyboardKey: '' }, // Will be set based on grid position
        type: 'meaning' as const
      }))

      // Combine and shuffle all boxes (13 word boxes + 13 meaning boxes = 26 total)
      const allBoxes = this.shuffleArray([...wordBoxes, ...meaningBoxes])

      // Fill the grid with shuffled boxes and assign correct keyboard keys
      allBoxes.forEach((box, index) => {
        if (index < 26) {
          box.pair.keyboardKey = KEYBOARD_KEYS[index]!
          this.activeBoxes[index] = box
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
      COLUMNS.forEach(columnIndices => {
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
      // Find all empty slots
      const emptySlots = this.activeBoxes
        .map((box, idx) => box === null ? idx : -1)
        .filter(idx => idx !== -1)
      
      if (emptySlots.length === 0 || this.wordQueue.length === 0) return

      // We replenish in pairs if possible
      while (emptySlots.length >= 2 && this.wordQueue.length > 0) {
        const nextPair = this.wordQueue.shift()!
        
        // Add word box
        const wordSlotIdx = Math.floor(Math.random() * emptySlots.length)
        const wordSlot = emptySlots.splice(wordSlotIdx, 1)[0]!
        
        // Find which row this slot is in
        let wordRow = 0
        COLUMNS.some(col => {
          const rowIdx = col.indexOf(wordSlot)
          if (rowIdx !== -1) {
            wordRow = rowIdx
            return true
          }
          return false
        })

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
        
        // Find which row this slot is in
        let meaningRow = 0
        COLUMNS.some(col => {
          const rowIdx = col.indexOf(meaningSlot)
          if (rowIdx !== -1) {
            meaningRow = rowIdx
            return true
          }
          return false
        })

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
      this.activeBoxes = Array(26).fill(null)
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

