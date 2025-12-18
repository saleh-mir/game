import { defineStore } from 'pinia'
import { useVocabularyStore } from './vocabulary'
import type { VocabPair } from './vocabulary'

export interface FlashcardSettings {
  flipDelayMs: number
  shuffleCards: boolean
  showProgressBar: boolean
}

interface FlashcardState {
  currentCardIndex: number
  cards: VocabPair[]
  isGameStarted: boolean
  isFlipped: boolean
  isPaused: boolean
  phaseStartedAtMs: number | null
  phaseRemainingMs: number
  settings: FlashcardSettings
  isSidebarVisible: boolean
  reviewedCards: Set<number>
  autoFlipTimeout: number | null
  autoAdvanceTimeout: number | null
}

export const useFlashcardStore = defineStore('flashcard', {
  state: (): FlashcardState => ({
    currentCardIndex: 0,
    cards: [],
    isGameStarted: false,
    isFlipped: false,
    isPaused: false,
    phaseStartedAtMs: null,
    phaseRemainingMs: 0,
    settings: {
      flipDelayMs: 1500,
      shuffleCards: false,
      showProgressBar: true
    },
    isSidebarVisible: true,
    reviewedCards: new Set(),
    autoFlipTimeout: null,
    autoAdvanceTimeout: null
  }),

  persist: {
    storage: piniaPluginPersistedstate.localStorage(),
    pick: ['settings', 'isSidebarVisible'],
  },

  actions: {
    clearTimers() {
      if (this.autoFlipTimeout !== null) {
        clearTimeout(this.autoFlipTimeout)
        this.autoFlipTimeout = null
      }
      if (this.autoAdvanceTimeout !== null) {
        clearTimeout(this.autoAdvanceTimeout)
        this.autoAdvanceTimeout = null
      }
    },

    getActiveRemainingMs() {
      const remaining = this.phaseRemainingMs
      if (this.isPaused || this.phaseStartedAtMs === null) return Math.max(0, remaining)
      const elapsed = Date.now() - this.phaseStartedAtMs
      return Math.max(0, remaining - elapsed)
    },

    startPhaseTimer() {
      this.clearTimers()
      this.isPaused = false
      this.phaseRemainingMs = this.settings.flipDelayMs
      this.phaseStartedAtMs = Date.now()

      if (!this.isFlipped) {
        this.autoFlipTimeout = setTimeout(() => {
          if (this.isGameStarted && !this.isFlipped && !this.isPaused) {
            this.flipCard()
          }
        }, this.phaseRemainingMs) as unknown as number
        return
      }

      this.autoAdvanceTimeout = setTimeout(() => {
        if (this.isGameStarted && this.isFlipped && !this.isPaused) {
          this.nextCard()
        }
      }, this.phaseRemainingMs) as unknown as number
    },

    pause() {
      if (!this.isGameStarted || this.isPaused) return
      this.phaseRemainingMs = this.getActiveRemainingMs()
      this.phaseStartedAtMs = null
      this.isPaused = true
      this.clearTimers()
    },

    resume() {
      if (!this.isGameStarted || !this.isPaused) return
      this.isPaused = false
      this.phaseStartedAtMs = Date.now()

      const remaining = Math.max(0, this.phaseRemainingMs)
      if (!this.isFlipped) {
        this.autoFlipTimeout = setTimeout(() => {
          if (this.isGameStarted && !this.isFlipped && !this.isPaused) {
            this.flipCard()
          }
        }, remaining) as unknown as number
        return
      }

      this.autoAdvanceTimeout = setTimeout(() => {
        if (this.isGameStarted && this.isFlipped && !this.isPaused) {
          this.nextCard()
        }
      }, remaining) as unknown as number
    },

    initializeGame() {
      const vocabularyStore = useVocabularyStore()
      vocabularyStore.parseCSV()
      
      if (vocabularyStore.vocabPairs.length === 0) {
        return
      }

      this.clearTimers()
      let cards = [...vocabularyStore.vocabPairs]
      
      if (this.settings.shuffleCards) {
        cards = this.shuffleArray(cards)
      }

      this.cards = cards
      this.currentCardIndex = 0
      this.isGameStarted = true
      this.isFlipped = false
      this.isPaused = false
      this.phaseStartedAtMs = null
      this.phaseRemainingMs = this.settings.flipDelayMs
      this.reviewedCards = new Set()

      this.startAutoFlip()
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

    startAutoFlip() {
      this.isFlipped = false
      this.startPhaseTimer()
    },

    flipCard() {
      this.clearTimers()
      this.isFlipped = true
      this.startPhaseTimer()
    },

    nextCard() {
      this.clearTimers()
      this.isPaused = false
      this.phaseStartedAtMs = null
      this.phaseRemainingMs = this.settings.flipDelayMs
      
      if (this.currentCardIndex < this.cards.length - 1) {
        this.reviewedCards.add(this.currentCardIndex)
        this.currentCardIndex++
        this.isFlipped = false
        this.startAutoFlip()
      } else {
        this.reviewedCards.add(this.currentCardIndex)
        this.isFlipped = false
      }
    },

    previousCard() {
      this.clearTimers()
      this.isPaused = false
      this.phaseStartedAtMs = null
      this.phaseRemainingMs = this.settings.flipDelayMs
      
      if (this.currentCardIndex > 0) {
        this.reviewedCards.delete(this.currentCardIndex)
        this.currentCardIndex--
        this.isFlipped = false
        this.startAutoFlip()
      }
    },

    goToCard(index: number) {
      if (index >= 0 && index < this.cards.length) {
        this.clearTimers()
        this.isPaused = false
        this.phaseStartedAtMs = null
        this.phaseRemainingMs = this.settings.flipDelayMs
        this.currentCardIndex = index
        this.isFlipped = false
        this.startAutoFlip()
      }
    },

    manualFlip() {
      this.clearTimers()
      this.isPaused = false
      this.phaseStartedAtMs = null
      this.phaseRemainingMs = this.settings.flipDelayMs

      this.isFlipped = !this.isFlipped
      this.startPhaseTimer()
    },

    updateSettings(newSettings: Partial<FlashcardSettings>) {
      const oldShuffle = this.settings.shuffleCards
      this.settings = { ...this.settings, ...newSettings }
      
      // If shuffle was turned on mid-game, shuffle the remaining cards
      if (!oldShuffle && this.settings.shuffleCards && this.isGameStarted && !this.isGameComplete) {
        const remainingCards = this.cards.slice(this.currentCardIndex)
        const shuffledRemaining = this.shuffleArray(remainingCards)
        this.cards = [...this.cards.slice(0, this.currentCardIndex), ...shuffledRemaining]
      }

      if (this.isGameStarted && !this.isGameComplete) {
        this.phaseRemainingMs = this.settings.flipDelayMs
        this.phaseStartedAtMs = null
        this.startPhaseTimer()
      }
    },

    toggleSidebar() {
      this.isSidebarVisible = !this.isSidebarVisible
    },

    resetGame() {
      this.clearTimers()
      this.currentCardIndex = 0
      this.cards = []
      this.isGameStarted = false
      this.isFlipped = false
      this.isPaused = false
      this.phaseStartedAtMs = null
      this.phaseRemainingMs = 0
      this.reviewedCards = new Set()
    },

    refreshActiveCards() {
      const vocabularyStore = useVocabularyStore()
      this.cards = this.cards.map(card => {
        const latest = vocabularyStore.vocabPairs.find(p => p.id === card.id)
        return latest || card
      })
    }
  },

  getters: {
    currentCard(): VocabPair | null {
      return this.cards[this.currentCardIndex] || null
    },

    isGameComplete(): boolean {
      return this.isGameStarted && 
             this.cards.length > 0 && 
             this.currentCardIndex === this.cards.length - 1 && 
             this.reviewedCards.has(this.currentCardIndex)
    },

    progress(): number {
      if (this.cards.length === 0) return 0
      return Math.round((this.reviewedCards.size / this.cards.length) * 100)
    },

    reviewedCount(): number {
      return this.reviewedCards.size
    }
  }
})

