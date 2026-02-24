<template>
  <div class="container">
    <h1>Live Statistik</h1>

    <textarea v-model="text" placeholder="Skriv din tekst her..." rows="6"></textarea>

    <table>
      <tbody>
        <tr>
          <td>Antal karakterer</td>
          <td>{{ characterCount }}</td>
        </tr>
        <tr>
          <td>Antal ord</td>
          <td>{{ wordCount }}</td>
        </tr>
        <tr>
          <td>Antal sætninger</td>
          <td>{{ sentenceCount }}</td>
        </tr>
        <tr>
          <td>Gennemsnitlig ordlængde</td>
          <td>{{ averageWordLength }}</td>
        </tr>
        <tr>
          <td>Antal white spaces</td>
          <td>{{ whiteSpaceCount }}</td>
        </tr>
        <tr>
          <td>Antal skrifttegn (uden spaces)</td>
          <td>{{ characterWithoutSpaces }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, computed } from "vue"

const text = ref("")

const characterCount = computed(() => text.value.length)

const whiteSpaceCount = computed(() => {
  return (text.value.match(/\s/g) || []).length
})

const characterWithoutSpaces = computed(() => {
  return text.value.replace(/\s/g, "").length
})

const words = computed(() => {
  return text.value
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0)
})

const wordCount = computed(() => words.value.length)

const sentenceCount = computed(() => {
  return (text.value.match(/[.!?]+/g) || []).length
})

const averageWordLength = computed(() => {
  if (words.value.length === 0) return 0

  const totalCharacters = words.value.reduce((sum, word) => {
    return sum + word.length
  }, 0)

  return (totalCharacters / words.value.length).toFixed(2)
})
</script>

<style>
.container {
  max-width: 600px;
  margin: 40px auto;
  font-family: Arial, sans-serif;
}

textarea {
  width: 100%;
  margin-bottom: 20px;
  padding: 10px;
  font-size: 16px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

td {
  border: 1px solid #ccc;
  padding: 8px;
}
</style>