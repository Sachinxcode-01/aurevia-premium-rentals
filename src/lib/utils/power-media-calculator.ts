export interface PowerMediaInput {
  cameraPowerWatts: number;
  accessoryWatts: number;
  shootingHoursPerDay: number;
  rollingRatioPercent: number;
  multiDayCount: number;
  batteryCapacityWh: number;
  batteryPricePerDay: number;
  conversionEfficiency?: number; // Default 0.90 (10% DC-DC / cable loss)
  safetyMarginPercent?: number; // Default 20%
  bitrateMBpsAt24fps: number;
  frameRate: number;
  mediaCapacityGB: number;
  mediaPricePerDay: number;
}

export interface PowerMediaMetrics {
  totalWatts: number;
  effectiveDrawWatts: number;
  dailyEnergyWh: number;
  dailyEnergyWithBufferWh: number;
  runtimePerBatteryHours: string;
  runtimePerBatteryMinutes: number;
  batteriesNeededPerDay: number;
  effectiveBitrateMBps: string;
  dailyRollingHours: string;
  totalDailyDataGB: number; // Decimal GB (base 1000)
  totalDailyDataGiB: number; // Binary GiB (base 1024)
  totalDailyDataTB: string; // Decimal TB
  totalDailyDataTiB: string; // Binary TiB
  recordTimePerCardMinutes: number;
  cardsNeededPerDay: number;
  totalShootDataTB: string;
  batteryDailyCost: number;
  mediaDailyCost: number;
  totalAccessoryDailyCost: number;
}

export function calculatePowerAndMedia(input: PowerMediaInput): PowerMediaMetrics {
  const efficiency = Math.min(1, Math.max(0.5, input.conversionEfficiency ?? 0.9));
  const safetyMultiplier = 1 + Math.max(0, input.safetyMarginPercent ?? 20) / 100;

  const totalWatts = Math.max(1, input.cameraPowerWatts + input.accessoryWatts);
  const effectiveDrawWatts = totalWatts / efficiency;

  const dailyEnergyWh = effectiveDrawWatts * Math.max(0.5, input.shootingHoursPerDay);
  const dailyEnergyWithBufferWh = dailyEnergyWh * safetyMultiplier;

  const batteryWh = Math.max(1, input.batteryCapacityWh);
  const runtimePerBatteryHours = batteryWh / effectiveDrawWatts;
  const runtimePerBatteryMinutes = Math.round(runtimePerBatteryHours * 60);
  const batteriesNeededPerDay = Math.max(1, Math.ceil(dailyEnergyWithBufferWh / batteryWh));

  const fpsMultiplier = Math.max(1, input.frameRate) / 24;
  const effectiveBitrateMBps = Math.max(0.1, input.bitrateMBpsAt24fps) * fpsMultiplier;

  const dailyRollingHours =
    Math.max(0.5, input.shootingHoursPerDay) * (Math.max(1, input.rollingRatioPercent) / 100);
  const dailyRollingSeconds = dailyRollingHours * 3600;

  // Total Daily Data in Decimal MB -> Decimal GB (1000 MB) and Binary GiB (bytes / 1024^3)
  const totalDailyDataMB = effectiveBitrateMBps * dailyRollingSeconds;
  const totalDailyDataBytes = totalDailyDataMB * 1000 * 1000;
  const totalDailyDataGB = totalDailyDataMB / 1000;
  const totalDailyDataGiB = totalDailyDataBytes / (1024 * 1024 * 1024);
  const totalDailyDataTB = totalDailyDataGB / 1000;
  const totalDailyDataTiB = totalDailyDataGiB / 1024;

  const cardGB = Math.max(1, input.mediaCapacityGB);
  const recordTimePerCardMinutes = Math.round((cardGB * 1000) / (effectiveBitrateMBps * 60));
  const cardsNeededPerDay = Math.max(2, Math.ceil(totalDailyDataGB / cardGB) + 1);

  const totalShootDataTB = totalDailyDataTB * Math.max(1, input.multiDayCount);

  const batteryDailyCost = batteriesNeededPerDay * Math.max(0, input.batteryPricePerDay);
  const mediaDailyCost = cardsNeededPerDay * Math.max(0, input.mediaPricePerDay);

  return {
    totalWatts,
    effectiveDrawWatts: Math.round(effectiveDrawWatts),
    dailyEnergyWh: Math.round(dailyEnergyWh),
    dailyEnergyWithBufferWh: Math.round(dailyEnergyWithBufferWh),
    runtimePerBatteryHours: runtimePerBatteryHours.toFixed(1),
    runtimePerBatteryMinutes,
    batteriesNeededPerDay,
    effectiveBitrateMBps: effectiveBitrateMBps.toFixed(1),
    dailyRollingHours: dailyRollingHours.toFixed(1),
    totalDailyDataGB: Math.round(totalDailyDataGB),
    totalDailyDataGiB: Math.round(totalDailyDataGiB),
    totalDailyDataTB: totalDailyDataTB.toFixed(2),
    totalDailyDataTiB: totalDailyDataTiB.toFixed(2),
    recordTimePerCardMinutes,
    cardsNeededPerDay,
    totalShootDataTB: totalShootDataTB.toFixed(2),
    batteryDailyCost,
    mediaDailyCost,
    totalAccessoryDailyCost: batteryDailyCost + mediaDailyCost,
  };
}
