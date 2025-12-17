<template>
  <div class="min-h-screen bg-linear-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
    <div class="container mx-auto px-4 py-12">
      <div class="text-center mb-12">
        <h1 class="text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Language Learning Games
        </h1>
        <p class="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          Choose a game to practice your language skills with interactive vocabulary matching
        </p>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
        <!-- Candy Crush Game Card -->
        <UCard class="hover:shadow-xl transition-shadow duration-300 cursor-pointer group" @click="navigateToCandyCrush">
          <div class="text-center space-y-4">
            <div class="text-6xl mb-4">🍬</div>
            <h3 class="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              Candy Crush
            </h3>
            <p class="text-gray-600 dark:text-gray-300 leading-relaxed">
              Match vocabulary pairs in this addictive puzzle-style game. Click or use your keyboard to find matching words and meanings.
            </p>
            <div class="pt-4">
              <UBadge color="primary" variant="soft" size="lg">
                Vocabulary Matching
              </UBadge>
            </div>
          </div>
        </UCard>

        <!-- Flashcards Game Card -->
        <UCard class="hover:shadow-xl transition-shadow duration-300 cursor-pointer group" @click="navigateToFlashcards">
          <div class="text-center space-y-4">
            <div class="text-6xl mb-4">🃏</div>
            <h3 class="text-2xl font-bold text-gray-900 dark:text-white group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors">
              Flashcards
            </h3>
            <p class="text-gray-600 dark:text-gray-300 leading-relaxed">
              Study with traditional flashcards. Flip through cards to practice memorization and test your knowledge.
            </p>
            <div class="pt-4">
              <UBadge color="success" variant="soft" size="lg">
                Memory Practice
              </UBadge>
            </div>
          </div>
        </UCard>

        <!-- Placeholder for future games -->
        <UCard class="opacity-50 hover:shadow-xl transition-shadow duration-300">
          <div class="text-center space-y-4">
            <div class="text-6xl mb-4">🚀</div>
            <h3 class="text-2xl font-bold text-gray-900 dark:text-white">
              More Games
            </h3>
            <p class="text-gray-600 dark:text-gray-300 leading-relaxed">
              Exciting new language learning games are coming soon. Stay tuned for more interactive ways to practice!
            </p>
            <div class="pt-4">
              <UBadge color="neutral" variant="soft" size="lg">
                In Development
              </UBadge>
            </div>
          </div>
        </UCard>
      </div>

      <!-- Footer with theme toggle -->
      <div class="text-center mt-16">
        <UButton
          :icon="colorMode.value === 'dark' ? 'i-heroicons-sun' : 'i-heroicons-moon'"
          color="neutral"
          variant="soft"
          size="lg"
          @click="toggleDarkMode"
        >
          {{ colorMode.value === 'dark' ? 'Light Mode' : 'Dark Mode' }}
        </UButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const colorMode = useColorMode()

const toggleDarkMode = () => {
  colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'
}

const navigateToCandyCrush = () => {
  navigateTo('/candy-crush')
}

const navigateToFlashcards = () => {
  navigateTo('/flashcards')
}
</script>


