import { defineStore } from 'pinia'

export interface VocabPart {
  text: string
  fontSize: number
}

export interface VocabPair {
  id: string
  word: string
  meaning: string
  wordParts: VocabPart[]
  meaningParts: VocabPart[]
}

export interface ColumnMapping {
  columnIndex: number
  columnName: string
  displayIn: 'word' | 'meaning' | 'ignore'
  order: number
  fontSize: number
}

interface VocabularyState {
  rawInput: string
  vocabPairs: VocabPair[]
  columnMappings: ColumnMapping[]
  csvHeaders: string[]
  hasHeaderRow: boolean
}

const DEFAULT_VOCABULARY = `word,pinyin,meaning
我,wǒ,I
你,nǐ,you
您,nín,you (polite)
他,tā,he
她,tā,she
他们,tāmen,they (mixed group)
她们,tāmen,they (women)
老师,lǎoshī,teacher
师生,shīshēng,teachers and students
很,hěn,very
不,bù,not
是,shì,to be
高,gāo,tall; high
我的,wǒ de,my
你的,nǐ de,your
你好,nǐ hǎo,hello
好玩,hǎowán,fun
无聊,wúliáo,boring
好看,hǎokàn,good-looking
喝,hē,to drink
好喝,hǎohē,tasty (for drinks)
吃,chī,to eat
好吃,hǎochī,delicious
热,rè,hot
热水,rèshuǐ,hot water
看,kàn,to look; watch
你呢,nǐ ne,and you?
你好吗,nǐ hǎo ma,how are you?
爱你,ài nǐ,love you
爱,ài,to love
矮,ǎi,short (height)
鸡肉,jīròu,chicken (meat)
牛,niú,cow; ox
牛肉,niúròu,beef
鸡,jī,chicken
冷,lěng,cold
大,dà,big
小,xiǎo,small
短,duǎn,short (length)
长,cháng,long (length)
漂亮,piàoliang,beautiful
难看,nánkàn,ugly
坏,huài,bad
便宜,piányi,cheap
贵,guì,expensive
容易,róngyì,easy
难,nán,difficult
轻,qīng,light (weight)
重,zhòng,heavy
干净,gānjìng,clean
肮脏,āngzāng,dirty
叫,jiào,to be called
什么,shénme,what
名字,míngzi,name
昨天,zuótiān,yesterday
今天,jīntiān,today
明天,míngtiān,tomorrow
一,yī,one
二,èr,two
两,liǎng,two
三,sān,three
死,sǐ,four
五,wǔ,five
六,liù,six
七,qī,seven
八,bā,eight
九,jiǔ,nine
十,shí,ten
百,bǎi,hundred
万,wàn,ten thousand
夫妻,fūqī,husband and wife
对,duì,right
错,cuò,wrong
哪里,nǎlǐ,where
那里,nàlǐ,there
这里,zhèlǐ,here
两个,liǎng gè,two (of something)
耶,yē,(exclamation of excitement)
有,yǒu,to have
從,cóng,from
送,sòng,send
买,mǎi,to buy
卖,mài,to sell
早上,zǎoshang,morning
只有,zhǐyǒu,only
太贵了,tài guì le,too expensive
太便宜了,tài pián yi le,too cheap
太好了,tài hǎo le,too good
太坏了,tài huài le,too bad
迟到,chí dào,late
多,duō,many
早上,zǎoshang,morning
早上好,zǎoshang hǎo,good morning
不好意色,bù hǎo yìsè,I'm sorry
没关系,méi guān xì,it's okay
对不起,duì bù qǐ,sorry`

export const useVocabularyStore = defineStore('vocabulary', {
  state: (): VocabularyState => ({
    rawInput: DEFAULT_VOCABULARY,
    vocabPairs: [],
    columnMappings: [],
    csvHeaders: [],
    hasHeaderRow: true
  }),

  persist: {
    storage: piniaPluginPersistedstate.localStorage(),
    pick: [
      'rawInput',
      'vocabPairs',
      'columnMappings',
      'csvHeaders',
      'hasHeaderRow',
    ],
    afterHydrate: (ctx) => {
      const store = ctx.store
      // Migration: Ensure all column mappings have a font size
      if (store.columnMappings && store.columnMappings.length > 0) {
        store.columnMappings = store.columnMappings.map((m: ColumnMapping) => ({
          ...m,
          fontSize: m.fontSize || (m.displayIn === 'word' ? 16 : 12)
        }))
      }
      store.parseCSV()
    },
  },

  actions: {
    refreshGames() {
      // Refresh active games to apply new font sizes/mappings immediately
      try {
        const candyCrushStore = useCandyCrushStore()
        candyCrushStore.refreshActivePairs()
      } catch (e) {
        // Store might not be initialized or available in this context
      }

      try {
        const flashcardStore = useFlashcardStore()
        flashcardStore.refreshActiveCards()
      } catch (e) {
        // Store might not be initialized or available in this context
      }
    },

    parseCSV() {
      const lines = this.rawInput.trim().split('\n').filter(line => line.trim())
      if (lines.length === 0) {
        this.vocabPairs = []
        return
      }

      let dataLines = lines
      let headers: string[] = []

      if (this.hasHeaderRow && lines[0]) {
        headers = lines[0].split(',').map(col => col.trim())
        this.csvHeaders = headers
        dataLines = lines.slice(1)

        if (this.columnMappings.length === 0) {
          this.columnMappings = headers.map((header, index) => ({
            columnIndex: index,
            columnName: header,
            displayIn: index === 0 ? 'word' : 'meaning',
            order: index === 0 ? 0 : index,
            fontSize: index === 0 ? 16 : 12
          }))
        }
      } else if (lines[0]) {
        const firstLineColumns = lines[0].split(',').map(col => col.trim())
        if (this.columnMappings.length === 0) {
          this.columnMappings = firstLineColumns.map((_, index) => ({
            columnIndex: index,
            columnName: `Column ${index + 1}`,
            displayIn: index === 0 ? 'word' : 'meaning',
            order: index === 0 ? 0 : index,
            fontSize: index === 0 ? 16 : 12
          }))
        }
      }

      const pairs: VocabPair[] = []

      dataLines.forEach((line, index) => {
        const columns = line.split(',').map(col => col.trim())

        const wordParts: VocabPart[] = []
        const meaningParts: VocabPart[] = []

        this.columnMappings.forEach(mapping => {
          if (mapping.columnIndex < columns.length) {
            const value = columns[mapping.columnIndex]
            if (value !== undefined) {
              const part = { text: value, fontSize: mapping.fontSize || (mapping.displayIn === 'word' ? 16 : 12) }
              if (mapping.displayIn === 'word') {
                wordParts[mapping.order] = part
              } else if (mapping.displayIn === 'meaning') {
                meaningParts[mapping.order] = part
              }
            }
          }
        })

        const finalWordParts = wordParts.filter(p => p !== undefined)
        const finalMeaningParts = meaningParts.filter(p => p !== undefined)

        const word = finalWordParts.map(p => p.text).join(' ')
        const meaning = finalMeaningParts.map(p => p.text).join('\n')

        if (word && meaning) {
          pairs.push({
            id: `pair-${index}`,
            word,
            meaning,
            wordParts: finalWordParts,
            meaningParts: finalMeaningParts
          })
        }
      })

      this.vocabPairs = pairs
    },

    updateColumnMappings(mappings: ColumnMapping[]) {
      this.columnMappings = mappings
      this.parseCSV()
      this.refreshGames()
    },

    resetColumnMappings() {
      this.columnMappings = []
      this.csvHeaders = []
      this.parseCSV()
      this.refreshGames()
    },

    setRawInput(input: string) {
      this.rawInput = input
      this.parseCSV()
      this.refreshGames()
    }
  },

  getters: {
    hasVocabulary(): boolean {
      return this.vocabPairs.length > 0
    }
  }
})
