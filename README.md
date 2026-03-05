# coop-controller 🐔

[![CI](https://github.com/AdametherzLab/coop-controller/actions/workflows/ci.yml/badge.svg)](https://github.com/AdametherzLab/coop-controller/actions) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org/) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Cluckin' Precision Automation for Your Flock**  
Solar-powered door schedules • Egg-cellent lighting plans • Breathe-easy ventilation math

### Features ✨
✅ Sunrise/sunset door timing with safety margins  
✅ Supplemental lighting planner for maximum egg production  
❄️ Season-aware ventilation calculations (CFM requirements)  
🔐 Strict input validation & production-grade TypeScript  

### Installation
```bash
npm install @adametherzlab/coop-controller
# or
bun add @adametherzlab/coop-controller
```

### Quick Start 🚀
```typescript
// REMOVED external import: import { getSunTimes, getDoorSchedule, getLightingSchedule, getVentilationRate } from "@adametherzlab/coop-controller";

// Configure your coop location
const location = {
  latitude: 40.7128 as Latitude,
  longitude: -74.0060 as Longitude
};

// Calculate schedules for today
const sunTimes = getSunTimes(location);
const doorSchedule = getDoorSchedule({
  location,
  sunriseMargin: 15,
  sunsetMargin: 30
});

// Plan lighting for 14h photoperiod
const lights = getLightingSchedule({
  sunriseTime: sunTimes.sunrise,
  sunsetTime: sunTimes.sunset,
  targetPhotoperiodHours: 14
});

// Calculate ventilation needs
const ventilation = getVentilationRate({
  flockSize: 10,
  temperature: 21.5,
  humidity: 60
});

console.log(`Doors open at ${doorSchedule.openTime}`);
```

### API Reference 📚

| Function | Parameters | Returns | Example |
|----------|------------|---------|---------|
| `getSunTimes` | `location: Location`, `date?: Date` | `SunTimes` (sunrise/sunset) | `getSunTimes(location, new Date('2024-06-21'))` |
| `getDoorSchedule` | `config: DoorConfig` (location + margins) | `DoorSchedule` | `getDoorSchedule({location, sunriseMargin: 30})` |
| `getLightingSchedule` | `config: LightingConfig` (target hours) | `LightingSchedule` | `getLightingSchedule({sunriseTime, targetPhotoperiodHours: 15})` |
| `getVentilationRate` | `config: VentilationConfig` (temp/humidity) | `VentilationResult` | `getVentilationRate({flockSize: 20, temp: 25})` |

### Advanced Usage 🔧
**Mid-Latitude Backyard Flock (10 hens):**
```typescript
// REMOVED external import: import type { CoopConfig } from "@adametherzlab/coop-controller";

const config: CoopConfig = {
  version: "1.0.0",
  location: {
    latitude: 41.8781 as Latitude,
    longitude: -87.6298 as Longitude
  },
  door: { sunriseMargin: 20, sunsetMargin: 45 },
  lighting: { targetPhotoperiodHours: 14 },
};

// Generate full automation plan
const automationPlan = {
  doors: getDoorSchedule(config),
  lights: getLightingSchedule({
    ...config.lighting,
    sunriseTime: getSunTimes(config.location).sunrise
  }),
  ventilation: getVentilationRate({
    flockSize: 10,
    temperature: -5,  // Winter scenario
    humidity: 70
  })
};

// Sample output:
// Doors: Open 6:45 AM • Close 6:15 PM
// Lights: On 5:30 AM • Off 7:30 PM (14h)
// Ventilation: 42 CFM total (32 temp + 10 humidity)
```

### Edge Cases & Notes 🚨
- **Polar Regions:** Uses NOAA's solar algorithm to handle midnight sun/polar night  
- **Summer Lighting:** Returns `null` for lighting schedule when natural light meets target  
- **Input Guards:**  
  - Latitude: -90 to 90  
  - Flock size: ≥1  
  - Humidity: 0-100%  
  - Photoperiod: 14-16 hours  

### Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md) for development guidelines and code standards.

### License
MIT © [AdametherzLab](https://github.com/AdametherzLab)