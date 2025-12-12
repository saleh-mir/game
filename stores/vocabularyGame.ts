import { defineStore } from 'pinia'

export interface VocabPair {
  id: string
  word: string
  meaning: string
  keyboardKey: string
}

interface VocabularyGameState {
  rawInput: string
  wordQueue: VocabPair[]
  activeWords: (VocabPair | null)[]
  activeMeanings: (VocabPair | null)[]
  selectedWord: number | null
  selectedMeaning: number | null
  score: number
  isGameStarted: boolean
  matchingPairs: number[]
  errorPairs: number[]
}

const KEYBOARD_KEYS = [
  'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P',
  'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L',
  'Z', 'X', 'C', 'V', 'B', 'N', 'M'
]

export const useVocabularyGameStore = defineStore('vocabularyGame', {
  state: (): VocabularyGameState => ({
    rawInput: '',
    wordQueue: [],
    activeWords: Array(26).fill(null),
    activeMeanings: Array(26).fill(null),
    selectedWord: null,
    selectedMeaning: null,
    score: 0,
    isGameStarted: false,
    matchingPairs: [],
    errorPairs: []
  }),

  actions: {
    parseCSV() {
      const lines = this.rawInput.trim().split('\n').filter(line => line.trim())
      const pairs: VocabPair[] = []

      lines.forEach((line, index) => {
        const columns = line.split(',').map(col => col.trim())
        if (columns.length >= 2) {
          const word = columns[0]
          const meaning = columns.slice(1).join(' ')
          
          pairs.push({
            id: `pair-${index}`,
            word,
            meaning,
            keyboardKey: ''
          })
        }
      })

      this.wordQueue = pairs
    },

    initializeGame() {
      this.parseCSV()
      
      if (this.wordQueue.length === 0) {
        return
      }

      this.score = 0
      this.selectedWord = null
      this.selectedMeaning = null
      this.isGameStarted = true

      const initialPairs = this.wordQueue.slice(0, 26)
      this.wordQueue = this.wordQueue.slice(26)

      this.activeWords = Array(26).fill(null)
      this.activeMeanings = Array(26).fill(null)

      initialPairs.forEach((pair, index) => {
        pair.keyboardKey = KEYBOARD_KEYS[index]
        this.activeWords[index] = { ...pair }
      })

      const shuffledPairs = this.shuffleArray([...initialPairs])
      shuffledPairs.forEach((pair, index) => {
        this.activeMeanings[index] = { ...pair }
      })
    },

    shuffleArray<T>(array: T[]): T[] {
      const shuffled = [...array]
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
      }
      return shuffled
    },

    selectBox(type: 'word' | 'meaning', index: number) {
      const box = type === 'word' ? this.activeWords[index] : this.activeMeanings[index]
      
      if (!box) return

      if (this.matchingPairs.length > 0 || this.errorPairs.length > 0) {
        return
      }

      if (type === 'word') {
        if (this.selectedWord === index) {
          this.selectedWord = null
          return
        }
        this.selectedWord = index
      } else {
        if (this.selectedMeaning === index) {
          this.selectedMeaning = null
          return
        }
        this.selectedMeaning = index
      }

      this.checkMatch()
    },

    checkMatch() {
      if (this.selectedWord === null || this.selectedMeaning === null) {
        return
      }

      const wordBox = this.activeWords[this.selectedWord]
      const meaningBox = this.activeMeanings[this.selectedMeaning]

      if (!wordBox || !meaningBox) {
        this.clearSelection()
        return
      }

      if (wordBox.id === meaningBox.id) {
        this.handleCorrectMatch()
      } else {
        this.handleIncorrectMatch()
      }
    },

    handleCorrectMatch() {
      if (this.selectedWord === null || this.selectedMeaning === null) return

      this.score++
      this.matchingPairs = [this.selectedWord, this.selectedMeaning]

      setTimeout(() => {
        if (this.selectedWord === null || this.selectedMeaning === null) return

        this.replaceMatchedPair(this.selectedWord, this.selectedMeaning)
        this.matchingPairs = []
        this.clearSelection()
      }, 800)
    },

    handleIncorrectMatch() {
      if (this.selectedWord === null || this.selectedMeaning === null) return
      
      this.errorPairs = [this.selectedWord, this.selectedMeaning]

      setTimeout(() => {
        this.errorPairs = []
        this.clearSelection()
      }, 600)
    },

    replaceMatchedPair(wordIndex: number, meaningIndex: number) {
      this.activeWords[wordIndex] = null
      this.activeMeanings[meaningIndex] = null

      if (this.wordQueue.length > 0) {
        const nextPair = this.wordQueue.shift()!
        nextPair.keyboardKey = KEYBOARD_KEYS[wordIndex]

        this.activeWords[wordIndex] = { ...nextPair }
        
        const availableMeaningSlots = this.activeMeanings
          .map((box, idx) => box === null ? idx : -1)
          .filter(idx => idx !== -1)
        
        if (availableMeaningSlots.length > 0) {
          const randomSlot = availableMeaningSlots[Math.floor(Math.random() * availableMeaningSlots.length)]
          this.activeMeanings[randomSlot] = { ...nextPair }
        }
      }
    },

    clearSelection() {
      this.selectedWord = null
      this.selectedMeaning = null
    },

    handleKeyPress(key: string) {
      const upperKey = key.toUpperCase()
      const keyIndex = KEYBOARD_KEYS.indexOf(upperKey)

      if (keyIndex === -1) return

      if (this.matchingPairs.length > 0 || this.errorPairs.length > 0) {
        return
      }

      if (this.selectedWord === null && this.selectedMeaning === null) {
        if (this.activeWords[keyIndex]) {
          this.selectBox('word', keyIndex)
        }
      } else if (this.selectedWord !== null && this.selectedMeaning === null) {
        if (this.activeMeanings[keyIndex]) {
          this.selectBox('meaning', keyIndex)
        }
      } else if (this.selectedWord === null && this.selectedMeaning !== null) {
        if (this.activeWords[keyIndex]) {
          this.selectBox('word', keyIndex)
        }
      }
    },

    resetGame() {
      this.rawInput = ''
      this.wordQueue = []
      this.activeWords = Array(26).fill(null)
      this.activeMeanings = Array(26).fill(null)
      this.selectedWord = null
      this.selectedMeaning = null
      this.score = 0
      this.isGameStarted = false
      this.matchingPairs = []
      this.errorPairs = []
    }
  },

  getters: {
    isGameComplete(): boolean {
      return this.isGameStarted && 
             this.wordQueue.length === 0 && 
             this.activeWords.every(box => box === null)
    }
  }
})

