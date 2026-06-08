import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useSearchStore = defineStore('search', () => {
  const searchParams = ref({
    type: 'flight',
    from: '',
    to: '',
    departDate: '',
    returnDate: '',
    adults: 1,
    children: 0,
    infants: 0,
    hotelCity: '',
    checkIn: '',
    checkOut: '',
    rooms: 1
  })

  const flightFilters = ref({
    airlines: [],
    stops: [],
    departTimeRanges: [],
    arriveTimeRanges: [],
    priceRange: [0, 10000]
  })

  const hotelFilters = ref({
    starLevels: [],
    priceRange: [0, 5000],
    amenities: [],
    scores: []
  })

  const sortBy = ref('recommend')

  const recentSearches = ref(JSON.parse(localStorage.getItem('recentSearches') || '[]'))

  const setSearchParams = (params) => {
    searchParams.value = { ...searchParams.value, ...params }
    addRecentSearch(params)
  }

  const addRecentSearch = (params) => {
    const item = { ...params, timestamp: Date.now() }
    recentSearches.value = [item, ...recentSearches.value.filter(
      r => !(r.from === params.from && r.to === params.to && r.departDate === params.departDate)
    )].slice(0, 10)
    localStorage.setItem('recentSearches', JSON.stringify(recentSearches.value))
  }

  const clearRecentSearches = () => {
    recentSearches.value = []
    localStorage.removeItem('recentSearches')
  }

  return {
    searchParams, flightFilters, hotelFilters, sortBy, recentSearches,
    setSearchParams, clearRecentSearches
  }
})
