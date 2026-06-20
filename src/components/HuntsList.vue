<script setup lang="ts">
import { GameVersions, Method, type Hunt } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { ref, onMounted, inject, nextTick } from 'vue'
import axios from 'axios'
import DeleteModal from './DeleteModal.vue'
import type { ThemeContext } from './ThemeSwitch.vue'

interface StepContext {
  step: number
  handleUpdateStep: (step: number | string) => void
}

const defaultStepContext: StepContext = {
  step: 1,
  handleUpdateStep: () => {},
}

interface ActiveHuntContext {
  handleUpdateActiveHunt: (hunt: Hunt) => void
}

const defaultActiveHuntContext: ActiveHuntContext = {
  handleUpdateActiveHunt: () => {},
}

const defaultThemeContext: ThemeContext = {
  isDark: false,
  toggleTheme: () => {},
}

const hunts = ref<Hunt[]>([])
const allPokemonNames = ref<string[]>([])
const { handleUpdateActiveHunt } =
  inject<ActiveHuntContext>('activeHunt') || defaultActiveHuntContext
const { step, handleUpdateStep } = inject<StepContext>('step') || defaultStepContext
const stepRef = ref<number | string>(step)
const isModalOpen = ref(false)
const deleteHunt = ref<string>('')
const { isDark } = inject<ThemeContext>('theme') || defaultThemeContext

onMounted(async () => {
  const storedHunts = localStorage.getItem('hunts')
  hunts.value = storedHunts === null ? [] : JSON.parse(storedHunts)

  // fetch names of all pokemon for dropdown search ease
  try {
    const { data } = await axios.get('https://pokeapi.co/api/v2/pokemon?limit=2000')
    // replace - with whitespace for better readability
    const allPokemon = data.results.map((pokemon: { name: string; url: string }) => {
      return pokemon.name.replace(/[- ]/g, ' ')
    })
    allPokemonNames.value = allPokemon
  } catch (error) {
    console.error('Error fetching Pokemon', error)
  }
})

const setHuntsInLocalStorage = () => {
  try {
    nextTick(() => localStorage.setItem('hunts', JSON.stringify(hunts.value)))
  } catch (error) {
    console.error('Error setting hunts', error)
  }
}

const handleNewHunt = () => {
  const newHunt = {
    id: uuidv4(),
    pokemon: '',
    count: 0,
    method: Method.RE,
    phase: 0,
    shinyCharm: false,
    active: false,
    isComplete: false,
    startedAt: null,
    completedAt: null,
  }
  hunts.value.unshift(newHunt)
  setHuntsInLocalStorage()
}

const handleUpdatePokemon = (id: string) => {
  // find modified hunt
  nextTick(async () => {
    const huntIndex = hunts.value.findIndex((hunt: Hunt) => hunt.id === id)
    if (huntIndex !== -1) {
      const hunt = hunts.value[huntIndex]
      try {
        // replace whitespace with -
        const pokemonResult = await axios.get(
          `https://pokeapi.co/api/v2/pokemon/${hunt?.pokemon?.replace(/[' ']/g, '-')}`,
        )
        hunt.pokemonId = pokemonResult.data.id
        hunt.sprite =
          pokemonResult.data.sprites.other.showdown.front_shiny ||
          pokemonResult.data.sprites.front_shiny
        handleUpdateHunt(id)
        // if updated pokemon is active
        if (hunt.active) handleSetActiveHunt(id, true)
      } catch (error) {
        console.error('Error fetching Pokemon', error)
      }
    }
  })
}

const handleUpdateHunt = (id: string) => {
  // find modified hunt
  const huntIndex = hunts.value.findIndex((hunt: Hunt) => hunt.id === id)
  // update hunt in store
  if (huntIndex !== -1) {
    setHuntsInLocalStorage()
  }
}

const handleDeleteHunt = (id: string) => {
  // find hunt to delete
  const huntIndex = hunts.value.findIndex((hunt: Hunt) => hunt.id === id)
  if (huntIndex !== -1) {
    // if deleting active pokemon, set to default
    if (hunts.value[huntIndex].active) {
      handleUpdateActiveHunt({
        id: '',
        count: 0,
        method: Method.RE,
        phase: 0,
        shinyCharm: false,
        active: false,
        isComplete: false,
        startedAt: null,
        completedAt: null,
      })
    }
    hunts.value.splice(huntIndex, 1)
    setHuntsInLocalStorage()
  }
}

const handleSetActiveHunt = (id: string, isActive?: boolean) => {
  hunts.value.forEach((hunt: Hunt) => {
    if (hunt.id === id) {
      hunt.active = isActive || !hunt.active
      if (hunt.active) handleUpdateActiveHunt(hunt)
      else {
        handleUpdateActiveHunt({
          id: '',
          count: 0,
          method: Method.RE,
          phase: 0,
          shinyCharm: false,
          active: false,
          isComplete: false,
          startedAt: null,
          completedAt: null,
        })
      }
    } else {
      hunt.active = false
    }
  })
  handleUpdateHunt(id)
}

const handleSetCompletedHunt = (id: string) => {
  // find modified hunt
  const huntIndex = hunts.value.findIndex((hunt: Hunt) => hunt.id === id)
  // update hunt in store
  if (huntIndex !== -1) {
    hunts.value[huntIndex].isComplete = !hunts.value[huntIndex].isComplete
    hunts.value[huntIndex].active = false
    setHuntsInLocalStorage()
  }
}

const handleModalOpen = (huntId: string) => {
  deleteHunt.value = huntId
  isModalOpen.value = true
}

const handleModalClose = () => {
  isModalOpen.value = false
}

const handleModalConfirm = () => {
  handleDeleteHunt(deleteHunt.value)
  isModalOpen.value = false
}
</script>

<template>
  <DeleteModal
    :isModalOpen="isModalOpen"
    :onClose="handleModalClose"
    :onConfirm="handleModalConfirm"
    />
  <v-btn @click="handleNewHunt" variant="outlined" color="#e8ba17" class="mt-8 w-50 mb-2">
    NEW HUNT
  </v-btn>
  <v-text-field
    label="Step"
    v-model="step"
    @update:model-value="handleUpdateStep(stepRef)"
    id="stepRef"
    name="stepRef"
    required
    variant="underlined"
    :style="{ width: '200px' }"
    class="mt-4"
  ></v-text-field>
  <div
    :class="['my-15', hunts.length > 0 ? 'border' : 'border-0', 'rounded-lg', 'overflow-hidden']"
    :style="{
      width: '80vw',
      borderColor: '#ced2d1',
    }"
  >
    <v-form v-for="(hunt, index) in hunts" :key="hunt.id"
      :style="{ 
        backgroundColor: hunt.isComplete ? '#d8bf3c' : '', 
        color: hunt.isComplete ? 'black' : ''
      }"
    >
      <div class="grid grid-cols-1 md:grid-cols-5 md:gap-4 align-center pt-4 px-4">
        <div class="grid justify-items-center">
          <img :src="hunt.sprite" class="max-w-35 max-h-35 lg:max-w-40 lg:max-h-40" />
        </div>
        <div class="grid justify-items-center">
          <h1 class="text-[24px] md:my-0 my-8">{{ hunt.count }}</h1>
        </div>
        <div>
          <v-autocomplete
            label="Pokemon"
            @update:model-value="handleUpdatePokemon(hunt.id)"
            v-model="hunt.pokemon"
            name="pokemon"
            :items="allPokemonNames"
            variant="underlined"
            :disabled="hunt.isComplete"
          ></v-autocomplete>
          <v-select
            label="Game Version"
            @update:model-value="handleUpdateHunt(hunt.id)"
            v-model="hunt.game"
            name="game"
            :items="Object.values(GameVersions).reverse()"
            variant="underlined"
            :disabled="hunt.isComplete"
          >
          </v-select>
          <v-date-input 
            @update:model-value="handleUpdateHunt(hunt.id)"
            v-model="hunt.startedAt"
            clearable 
            prepend-icon="" 
            label="Date Started" 
            variant="underlined" 
            :disabled="hunt.isComplete">
          </v-date-input>
        </div>
        <div>
          <v-select
            label="Method"
            @update:model-value="handleUpdateHunt(hunt.id)"
            v-model="hunt.method"
            name="method"
            :items="Object.values(Method)"
            variant="underlined"
            :disabled="hunt.isComplete"
          >
          </v-select>
          <v-text-field
            label="Phase"
            @change="handleUpdateHunt(hunt.id)"
            v-model="hunt.phase"
            name="phase"
            required
            variant="underlined"
            :disabled="hunt.isComplete"
          ></v-text-field>
          <v-date-input 
            @update:model-value="handleUpdateHunt(hunt.id)"
            v-model="hunt.completedAt"
            clearable 
            prepend-icon="" 
            label="Date Completed" 
            variant="underlined" 
            :disabled="hunt.isComplete">
          </v-date-input>
        </div>
        <div class="grid justify-items-center align-items-center mb-8">
          <v-layout>
            <v-checkbox
              label="Shiny Charm"
              @change="handleUpdateHunt(hunt.id)"
              v-model="hunt.shinyCharm"
              name="shinyCharm"
              density="compact"
              hide-details
              :disabled="hunt.isComplete"
            ></v-checkbox>
          </v-layout>
          <v-btn
            :variant="hunt.active ? 'flat' : 'outlined'"
            color="green"
            class="mt-1 ml-1 mb-4 w-30 md:w-25 lg:w-30"
            @click="handleSetActiveHunt(hunt.id)"
            :disabled="hunt.isComplete"
            >ACTIVE</v-btn
          >
          <v-btn
            prepend-icon="mdi-trash-can-outline"
            variant="outlined"
            color="red"
            class="ml-1 w-30 mb-4 md:w-25 lg:w-30"
            @click="handleModalOpen(hunt.id)"
            :disabled="hunt.isComplete"
            >DELETE</v-btn
          >
          <v-btn
            :variant="hunt.isComplete ? 'flat' : 'outlined'"
            color="#ceb42a"
            class="ml-1 w-30 md:w-25 lg:w-30"
            @click="handleSetCompletedHunt(hunt.id)"
            >COMPLETE</v-btn
          >
        </div>
      </div>
      <hr v-if="index !== hunts.length - 1" :style="{ color: isDark ? '#424543' : '#ced2d1' }" />
    </v-form>
  </div>
</template>
