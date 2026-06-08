import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useFavoritesStore = defineStore('favorites', () => {
  const favorites = ref(JSON.parse(localStorage.getItem('favorites') || '[]'))

  const addFavorite = (item) => {
    if (!favorites.value.find(f => f.id === item.id && f.type === item.type)) {
      favorites.value.push(item)
      persist()
    }
  }

  const removeFavorite = (id, type) => {
    favorites.value = favorites.value.filter(f => !(f.id === id && f.type === type))
    persist()
  }

  const isFavorite = (id, type) => {
    return favorites.value.some(f => f.id === id && f.type === type)
  }

  const toggleFavorite = (item) => {
    if (isFavorite(item.id, item.type)) {
      removeFavorite(item.id, item.type)
    } else {
      addFavorite(item)
    }
  }

  const persist = () => {
    localStorage.setItem('favorites', JSON.stringify(favorites.value))
  }

  const flightFavorites = computed(() => favorites.value.filter(f => f.type === 'flight'))
  const hotelFavorites = computed(() => favorites.value.filter(f => f.type === 'hotel'))

  return { favorites, flightFavorites, hotelFavorites, addFavorite, removeFavorite, isFavorite, toggleFavorite }
})
