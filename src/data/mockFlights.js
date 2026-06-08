const airlines = [
  { code: 'CA', name: '中国国际航空', logo: 'https://via.placeholder.com/32x32/0055A4/FFFFFF?text=CA' },
  { code: 'MU', name: '东方航空', logo: 'https://via.placeholder.com/32x32/0066CC/FFFFFF?text=MU' },
  { code: 'CZ', name: '南方航空', logo: 'https://via.placeholder.com/32x32/0044AA/FFFFFF?text=CZ' },
  { code: 'HU', name: '海南航空', logo: 'https://via.placeholder.com/32x32/D4380D/FFFFFF?text=HU' },
  { code: '3U', name: '四川航空', logo: 'https://via.placeholder.com/32x32/CF132B/FFFFFF?text=3U' },
  { code: 'MF', name: '厦门航空', logo: 'https://via.placeholder.com/32x32/08979C/FFFFFF?text=MF' },
  { code: 'ZH', name: '深圳航空', logo: 'https://via.placeholder.com/32x32/135200/FFFFFF?text=ZH' },
  { code: 'HO', name: '吉祥航空', logo: 'https://via.placeholder.com/32x32/531DAB/FFFFFF?text=HO' }
]

const airports = [
  { code: 'PEK', name: '北京首都', city: '北京' },
  { code: 'PKX', name: '北京大兴', city: '北京' },
  { code: 'SHA', name: '上海虹桥', city: '上海' },
  { code: 'PVG', name: '上海浦东', city: '上海' },
  { code: 'CAN', name: '广州白云', city: '广州' },
  { code: 'SZX', name: '深圳宝安', city: '深圳' },
  { code: 'CTU', name: '成都天府', city: '成都' },
  { code: 'HGH', name: '杭州萧山', city: '杭州' },
  { code: 'XIY', name: '西安咸阳', city: '西安' },
  { code: 'CKG', name: '重庆江北', city: '重庆' },
  { code: 'KMG', name: '昆明长水', city: '昆明' },
  { code: 'NKG', name: '南京禄口', city: '南京' }
]

const platforms = ['携程', '飞猪', '去哪儿', '美团', '同程', '航旅纵横', '官方App']

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function formatTime(hour, minute) {
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`
}

function generateFlightId() {
  return 'FL' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).substr(2, 3).toUpperCase()
}

export function generateFlights(fromCity, toCity, date, count = 50) {
  const flights = []
  const fromAirport = airports.find(a => a.city === fromCity) || airports[0]
  const toAirport = airports.find(a => a.city === toCity) || airports[1]

  for (let i = 0; i < count; i++) {
    const airline = airlines[randomInt(0, airlines.length - 1)]
    const flightNo = airline.code + randomInt(1000, 9999)

    const depHour = randomInt(6, 23)
    const depMinute = randomInt(0, 59)
    const durationHour = randomInt(1, 5)
    const durationMinute = randomInt(0, 59)

    const arrHour = (depHour + durationHour + Math.floor((depMinute + durationMinute) / 60)) % 24
    const arrMinute = (depMinute + durationMinute) % 60

    const stops = Math.random() > 0.8 ? (Math.random() > 0.5 ? 1 : 2) : 0
    const stopCities = stops > 0
      ? Array.from({ length: stops }, () => airports[randomInt(0, airports.length - 1)].city)
      : []

    const basePrice = randomInt(300, 3000)
    const prices = platforms.map(p => ({
      platform: p,
      price: basePrice + randomInt(-200, 300),
      originalPrice: basePrice + randomInt(100, 500),
      tag: Math.random() > 0.7 ? (Math.random() > 0.5 ? '特价' : '返现') : null
    })).sort((a, b) => a.price - b.price)

    flights.push({
      id: generateFlightId(),
      type: 'flight',
      airline,
      flightNo,
      from: { city: fromCity, airport: fromAirport.name, code: fromAirport.code },
      to: { city: toCity, airport: toAirport.name, code: toAirport.code },
      departTime: formatTime(depHour, depMinute),
      arriveTime: formatTime(arrHour, arrMinute),
      duration: `${durationHour}h${durationMinute}m`,
      durationMinutes: durationHour * 60 + durationMinute,
      stops,
      stopCities,
      date,
      prices,
      lowestPrice: prices[0].price,
      baggage: randomInt(20, 30) + 'kg',
      aircraft: ['波音737', '空客A320', '波音787', '空客A350'][randomInt(0, 3)],
      onTimeRate: randomInt(80, 99) + '%'
    })
  }

  return flights.sort((a, b) => a.lowestPrice - b.lowestPrice)
}

export { airlines, airports }
