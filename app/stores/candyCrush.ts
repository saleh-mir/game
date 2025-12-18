import { defineStore } from 'pinia'
import { useVocabularyStore } from './vocabulary'
import type { VocabPair } from './vocabulary'

export interface CandyCrushVocabPair extends VocabPair {
  keyboardKey: string
}

interface CandyCrushVocabBox {
  pair: CandyCrushVocabPair
  type: 'word' | 'meaning'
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
}

const KEYBOARD_KEYS = [
  'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
  'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L',
  'Z', 'X', 'C', 'V', 'B', 'N', 'M'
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
    isSidebarVisible: true
  }),

  persist: {
    storage: piniaPluginPersistedstate.localStorage(),
    pick: [
      'wordQueue',
      'activeBoxes',
      'score',
      'isGameStarted',
      'isSidebarVisible',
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
      this.activeBoxes[wordIndex] = null
      this.activeBoxes[meaningIndex] = null

      if (this.wordQueue.length > 0) {
        const nextPair = this.wordQueue.shift()!

        // Add new word box
        const availableWordSlots = this.activeBoxes
          .map((box, idx) => box === null ? idx : -1)
          .filter(idx => idx !== -1)

        if (availableWordSlots.length > 0) {
          const randomWordSlot = availableWordSlots[Math.floor(Math.random() * availableWordSlots.length)]!
          this.activeBoxes[randomWordSlot] = {
            pair: { ...nextPair, keyboardKey: KEYBOARD_KEYS[randomWordSlot]! },
            type: 'word'
          }
        }

        // Add new meaning box (use different slot than word if possible)
        const availableMeaningSlots = this.activeBoxes
          .map((box, idx) => box === null ? idx : -1)
          .filter(idx => idx !== -1)

        if (availableMeaningSlots.length > 0) {
          let randomMeaningSlot = availableMeaningSlots[Math.floor(Math.random() * availableMeaningSlots.length)]!

          // Try to avoid putting meaning in same slot as the word we just added
          if (availableMeaningSlots.length > 1 && this.activeBoxes[randomMeaningSlot] &&
              this.activeBoxes[randomMeaningSlot]!.type === 'word' &&
              this.activeBoxes[randomMeaningSlot]!.pair.id === nextPair.id) {
            const otherSlots = availableMeaningSlots.filter(slot => slot !== randomMeaningSlot)
            if (otherSlots.length > 0) {
              randomMeaningSlot = otherSlots[Math.floor(Math.random() * otherSlots.length)]!
            }
          }

          this.activeBoxes[randomMeaningSlot] = {
            pair: { ...nextPair, keyboardKey: KEYBOARD_KEYS[randomMeaningSlot]! },
            type: 'meaning'
          }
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

