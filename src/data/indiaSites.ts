import type { SiteRecord, SectorType, WorkIntensity } from '../types/heatshield';

// STAND-IN seed data (original file was never included in the project).
function mk(
  id: string, name: string, city: string, state: string, sector: SectorType,
  lat: number, lng: number, temp: number, hum: number, workers: number,
  intensity: WorkIntensity = 'Moderate', solar = 600, shade = 30, minutes = 90,
): SiteRecord {
  const hours = ['09:00', '11:00', '13:00', '15:00', '17:00'];
  return {
    id, name, zone: city, city, state, sector, lat, lng,
    supervisorName: 'Site Supervisor',
    supervisorPhone: '+91 90000 00000',
    workerCount: workers,
    ambientTempC: temp,
    humidityPct: hum,
    windKmh: 8,
    solarLoadWm2: solar,
    shadeCoveragePct: shade,
    workIntensity: intensity,
    exposureMinutes: minutes,
    breaksScheduled: 4,
    breaksCompleted: 2,
    waterStatus: 'Adequate',
    sensorSource: 'Seed baseline',
    lastUpdatedIso: '2026-05-01T12:00:00+05:30',
    hourlyHistory: hours.map((hour, i) => {
      const t = temp - 4 + i * 2;
      return { hour, tempC: t, humidityPct: hum, wbgtC: Math.round((t * 0.75 + hum * 0.04) * 10) / 10 };
    }),
  };
}

export const INDIA_SITES: SiteRecord[] = [
  mk('ind-amd-01', 'Ahmedabad Metro Construction Yard', 'Ahmedabad', 'Gujarat', 'Construction', 23.0225, 72.5714, 41, 38, 120, 'Heavy', 850, 20, 120),
  mk('ind-amd-02', 'Ahmedabad Traffic Marshal Post', 'Ahmedabad', 'Gujarat', 'Traffic Police', 23.0300, 72.5800, 36, 45, 18, 'Light', 650, 40, 60),
  mk('ind-del-01', 'Delhi Delivery Hub', 'New Delhi', 'Delhi', 'Delivery', 28.6139, 77.2090, 37, 30, 60, 'Moderate', 700, 35, 90),
  mk('ind-mum-01', 'Mumbai Coastal Road Site', 'Mumbai', 'Maharashtra', 'Construction', 19.0760, 72.8777, 31, 70, 90, 'Moderate', 500, 40, 90),
  mk('ind-jai-01', 'Jaipur Solar Array', 'Jaipur', 'Rajasthan', 'Agriculture', 26.9124, 75.7873, 43, 22, 45, 'Heavy', 900, 15, 120),
  mk('ind-blr-01', 'Bengaluru Tech Park Build', 'Bengaluru', 'Karnataka', 'Construction', 12.9716, 77.5946, 28, 55, 75, 'Light', 400, 50, 60),
  mk('ind-hyd-01', 'Hyderabad Street Vending Zone', 'Hyderabad', 'Telangana', 'Street Vending', 17.3850, 78.4867, 34, 40, 30, 'Moderate', 650, 45, 75),
  mk('ind-nag-01', 'Nagpur Farm Cooperative', 'Nagpur', 'Maharashtra', 'Agriculture', 21.1458, 79.0882, 44, 25, 50, 'Very Heavy', 920, 10, 150),
];
