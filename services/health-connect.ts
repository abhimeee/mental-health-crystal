import { Platform } from 'react-native';

// Import HealthConnect with error handling for when native module isn't linked
let HealthConnect: any;
let HealthConnectTypes: {
    ExerciseSessionRecord: any;
    SleepSessionRecord: any;
    StepsRecord: any;
} | null = null;

try {
    const healthConnectModule = require('react-native-health-connect');
    HealthConnect = healthConnectModule.default || healthConnectModule;
    HealthConnectTypes = {
        ExerciseSessionRecord: healthConnectModule.ExerciseSessionRecord,
        SleepSessionRecord: healthConnectModule.SleepSessionRecord,
        StepsRecord: healthConnectModule.StepsRecord,
    };
} catch (error) {
    console.warn('[Health Connect] Native module not available. Make sure to rebuild the app after installing react-native-health-connect.');
    HealthConnect = null;
}

type ExerciseSessionRecord = any;
type SleepSessionRecord = any;
type StepsRecord = any;

// TimeRangeFilter is not exported, define it locally
type TimeRangeFilter = {
    operator: 'between';
    startTime: string;
    endTime: string;
} | {
    operator: 'after';
    startTime: string;
} | {
    operator: 'before';
    endTime: string;
};

/**
 * Health Connect Service
 * 
 * This service provides an abstraction layer for fetching health data from Android Health Connect.
 * It handles permissions, data fetching, and error handling.
 * 
 * Note: This only works on Android devices with Health Connect installed.
 */

export interface HealthConnectMetrics {
  steps: number | null;
  exerciseMinutes: number | null;
  sleepHours: number | null;
  hydrationLiters: number | null;
  weightKg: number | null;
  bloodPressure: { systolic: number; diastolic: number } | null;
  glucose: number | null;
  lastGlucoseCheck: Date | null;
  glucoseStatus: 'low' | 'normal' | 'high' | null;
}

export interface HealthConnectPermissions {
  steps: boolean;
  exercise: boolean;
  sleep: boolean;
  hydration: boolean;
  weight: boolean;
  bloodPressure: boolean;
  glucose: boolean;
}

/**
 * Check if Health Connect is available on this device
 */
export async function isHealthConnectAvailable(): Promise<boolean> {
  if (Platform.OS !== 'android') {
    console.log('[Health Connect] Not Android platform');
    return false;
  }

  if (!HealthConnect) {
    console.warn('[Health Connect] Native module not available. Please rebuild the app with: npx expo prebuild --clean && npx expo run:android');
    return false;
  }

  try {
    // Initialize Health Connect first
    const initialized = await HealthConnect.initialize();
    if (!initialized) {
      console.log('[Health Connect] Failed to initialize');
      return false;
    }

    const status = await HealthConnect.getSdkStatus();
    console.log('[Health Connect] SDK Status:', status);
    // Status 2 means SDK is available
    // Status 1 means installed but not available
    // Status 0 means not installed
    const isAvailable = status === 2;
    console.log('[Health Connect] Available:', isAvailable);
    return isAvailable;
  } catch (error) {
    console.error('[Health Connect] Error checking availability:', error);
    return false;
  }
}

/**
 * Request all necessary permissions for health data access
 */
export async function requestHealthConnectPermissions(): Promise<HealthConnectPermissions> {
  if (Platform.OS !== 'android') {
    return {
      steps: false,
      exercise: false,
      sleep: false,
      hydration: false,
      weight: false,
      bloodPressure: false,
      glucose: false,
    };
  }

  if (!HealthConnect) {
    console.warn('[Health Connect] Native module not available');
    return {
      steps: false,
      exercise: false,
      sleep: false,
      hydration: false,
      weight: false,
      bloodPressure: false,
      glucose: false,
    };
  }

  try {
    const isAvailable = await isHealthConnectAvailable();
    if (!isAvailable) {
      console.warn('Health Connect is not available on this device');
      return {
        steps: false,
        exercise: false,
        sleep: false,
        hydration: false,
        weight: false,
        bloodPressure: false,
        glucose: false,
      };
    }

    // Request permissions for all data types we need
    const granted = await HealthConnect.requestPermission([
      { accessType: 'read', recordType: 'Steps' },
      { accessType: 'read', recordType: 'ExerciseSession' },
      { accessType: 'read', recordType: 'SleepSession' },
      { accessType: 'read', recordType: 'Hydration' },
      { accessType: 'read', recordType: 'Weight' },
      { accessType: 'read', recordType: 'BloodPressure' },
      { accessType: 'read', recordType: 'BloodGlucose' },
    ]);

    return {
      steps: granted.some((p: any) => p.recordType === 'Steps'),
      exercise: granted.some((p: any) => p.recordType === 'ExerciseSession'),
      sleep: granted.some((p: any) => p.recordType === 'SleepSession'),
      hydration: granted.some((p: any) => p.recordType === 'Hydration'),
      weight: granted.some((p: any) => p.recordType === 'Weight'),
      bloodPressure: granted.some((p: any) => p.recordType === 'BloodPressure'),
      glucose: granted.some((p: any) => p.recordType === 'BloodGlucose'),
    };
  } catch (error) {
    console.error('Error requesting Health Connect permissions:', error);
    return {
      steps: false,
      exercise: false,
      sleep: false,
      hydration: false,
      weight: false,
      bloodPressure: false,
      glucose: false,
    };
  }
}

/**
 * Check current permission status
 */
export async function checkHealthConnectPermissions(): Promise<HealthConnectPermissions> {
  if (Platform.OS !== 'android') {
    return {
      steps: false,
      exercise: false,
      sleep: false,
      hydration: false,
      weight: false,
      bloodPressure: false,
      glucose: false,
    };
  }

  if (!HealthConnect) {
    return {
      steps: false,
      exercise: false,
      sleep: false,
      hydration: false,
      weight: false,
      bloodPressure: false,
      glucose: false,
    };
  }

  try {
    const isAvailable = await isHealthConnectAvailable();
    if (!isAvailable) {
      return {
        steps: false,
        exercise: false,
        sleep: false,
        hydration: false,
        weight: false,
        bloodPressure: false,
        glucose: false,
      };
    }

    const permissions = await HealthConnect.getGrantedPermissions();
    
    return {
      steps: permissions.some((p: any) => p.recordType === 'Steps'),
      exercise: permissions.some((p: any) => p.recordType === 'ExerciseSession'),
      sleep: permissions.some((p: any) => p.recordType === 'SleepSession'),
      hydration: permissions.some((p: any) => p.recordType === 'Hydration'),
      weight: permissions.some((p: any) => p.recordType === 'Weight'),
      bloodPressure: permissions.some((p: any) => p.recordType === 'BloodPressure'),
      glucose: permissions.some((p: any) => p.recordType === 'BloodGlucose'),
    };
  } catch (error) {
    console.error('Error checking Health Connect permissions:', error);
    return {
      steps: false,
      exercise: false,
      sleep: false,
      hydration: false,
      weight: false,
      bloodPressure: false,
      glucose: false,
    };
  }
}

/**
 * Get time range for today
 */
function getTodayTimeRange(): TimeRangeFilter {
  const now = new Date();
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);

  return {
    operator: 'between',
    startTime: startOfDay.toISOString(),
    endTime: now.toISOString(),
  };
}

/**
 * Fetch steps for today
 */
async function fetchStepsToday(): Promise<number | null> {
  if (!HealthConnect) {
    return null;
  }
  try {
    const timeRange = getTodayTimeRange();
    const result = await HealthConnect.readRecords('Steps', { timeRangeFilter: timeRange });
    
    if (!result || result.records.length === 0) {
      return null;
    }

    // Sum all steps records for today
    const totalSteps = result.records.reduce((sum: number, record: any) => {
      const stepsRecord = record as StepsRecord;
      return sum + (stepsRecord.count || 0);
    }, 0);

    return totalSteps;
  } catch (error) {
    console.error('Error fetching steps:', error);
    return null;
  }
}

/**
 * Fetch exercise minutes for today
 */
async function fetchExerciseToday(): Promise<number | null> {
  if (!HealthConnect) {
    return null;
  }
  try {
    const timeRange = getTodayTimeRange();
    const result = await HealthConnect.readRecords('ExerciseSession', { timeRangeFilter: timeRange });
    
    if (!result || result.records.length === 0) {
      return null;
    }

    // Calculate total exercise time in minutes
    let totalMinutes = 0;
    for (const record of result.records) {
      const exercise = record as ExerciseSessionRecord;
      if (exercise.startTime && exercise.endTime) {
        const start = new Date(exercise.startTime);
        const end = new Date(exercise.endTime);
        const durationMs = end.getTime() - start.getTime();
        totalMinutes += Math.round(durationMs / (1000 * 60));
      }
    }

    return totalMinutes;
  } catch (error) {
    console.error('Error fetching exercise:', error);
    return null;
  }
}

/**
 * Fetch sleep hours from last night
 */
async function fetchSleepLastNight(): Promise<number | null> {
  if (!HealthConnect) {
    return null;
  }
  try {
    const now = new Date();
    const lastNight = new Date(now);
    lastNight.setDate(lastNight.getDate() - 1);
    lastNight.setHours(18, 0, 0, 0); // Start from 6 PM yesterday
    
    const thisMorning = new Date(now);
    thisMorning.setHours(10, 0, 0, 0); // Until 10 AM today

    const timeRange: TimeRangeFilter = {
      operator: 'between',
      startTime: lastNight.toISOString(),
      endTime: thisMorning.toISOString(),
    };

    const result = await HealthConnect.readRecords('SleepSession', { timeRangeFilter: timeRange });
    
    if (!result || result.records.length === 0) {
      return null;
    }

    // Calculate total sleep time in hours
    let totalHours = 0;
    for (const record of result.records) {
      const sleep = record as SleepSessionRecord;
      if (sleep.startTime && sleep.endTime) {
        const start = new Date(sleep.startTime);
        const end = new Date(sleep.endTime);
        const durationMs = end.getTime() - start.getTime();
        totalHours += durationMs / (1000 * 60 * 60);
      }
    }

    return Math.round(totalHours * 10) / 10; // Round to 1 decimal
  } catch (error) {
    console.error('Error fetching sleep:', error);
    return null;
  }
}

/**
 * Fetch hydration (water intake) for today
 */
async function fetchHydrationToday(): Promise<number | null> {
  if (!HealthConnect) {
    return null;
  }
  try {
    const timeRange = getTodayTimeRange();
    const result = await HealthConnect.readRecords('Hydration', { timeRangeFilter: timeRange });
    
    if (!result || result.records.length === 0) {
      return null;
    }

    // Sum all hydration records for today (convert to liters)
    const totalVolume = result.records.reduce((sum: number, record: any) => {
      // RecordResult types have volume as VolumeResult with inMilliliters
      const hydration = record as { volume?: { inMilliliters?: number; inLiters?: number } };
      // Prefer inLiters if available, otherwise convert from milliliters
      if (hydration.volume?.inLiters !== undefined) {
        return sum + hydration.volume.inLiters;
      }
      return sum + ((hydration.volume?.inMilliliters || 0) / 1000);
    }, 0);

    return Math.round(totalVolume * 10) / 10; // Round to 1 decimal
  } catch (error) {
    console.error('Error fetching hydration:', error);
    return null;
  }
}

/**
 * Fetch most recent weight
 */
async function fetchWeight(): Promise<number | null> {
  if (!HealthConnect) {
    return null;
  }
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const timeRange: TimeRangeFilter = {
      operator: 'between',
      startTime: thirtyDaysAgo.toISOString(),
      endTime: now.toISOString(),
    };

    const result = await HealthConnect.readRecords('Weight', { timeRangeFilter: timeRange });
    
    if (!result || result.records.length === 0) {
      return null;
    }

    // Get the most recent weight record
    const weights = result.records as Array<{ time?: string; weight?: { inKilograms?: number } }>;
    weights.sort((a, b) => {
      const timeA = a.time ? new Date(a.time).getTime() : 0;
      const timeB = b.time ? new Date(b.time).getTime() : 0;
      return timeB - timeA; // Most recent first
    });

    const mostRecent = weights[0];
    if (mostRecent.weight?.inKilograms !== undefined) {
      return Math.round(mostRecent.weight.inKilograms * 10) / 10; // Round to 1 decimal
    }

    return null;
  } catch (error) {
    console.error('Error fetching weight:', error);
    return null;
  }
}

/**
 * Fetch most recent blood pressure
 */
async function fetchBloodPressure(): Promise<{ systolic: number; diastolic: number } | null> {
  if (!HealthConnect) {
    return null;
  }
  try {
    const now = new Date();
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const timeRange: TimeRangeFilter = {
      operator: 'between',
      startTime: sevenDaysAgo.toISOString(),
      endTime: now.toISOString(),
    };

    const result = await HealthConnect.readRecords('BloodPressure', { timeRangeFilter: timeRange });
    
    if (!result || result.records.length === 0) {
      return null;
    }

    // Get the most recent blood pressure record
    const bpRecords = result.records as Array<{
      time?: string;
      systolic?: { inMillimetersOfMercury?: number };
      diastolic?: { inMillimetersOfMercury?: number };
    }>;
    bpRecords.sort((a, b) => {
      const timeA = a.time ? new Date(a.time).getTime() : 0;
      const timeB = b.time ? new Date(b.time).getTime() : 0;
      return timeB - timeA; // Most recent first
    });

    const mostRecent = bpRecords[0];
    if (mostRecent.systolic?.inMillimetersOfMercury !== undefined && 
        mostRecent.diastolic?.inMillimetersOfMercury !== undefined) {
      return {
        systolic: mostRecent.systolic.inMillimetersOfMercury,
        diastolic: mostRecent.diastolic.inMillimetersOfMercury,
      };
    }

    return null;
  } catch (error) {
    console.error('Error fetching blood pressure:', error);
    return null;
  }
}

/**
 * Fetch most recent glucose reading
 */
async function fetchGlucose(): Promise<{ value: number; timestamp: Date } | null> {
  if (!HealthConnect) {
    return null;
  }
  try {
    const now = new Date();
    const twentyFourHoursAgo = new Date(now);
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24);

    const timeRange: TimeRangeFilter = {
      operator: 'between',
      startTime: twentyFourHoursAgo.toISOString(),
      endTime: now.toISOString(),
    };

    const result = await HealthConnect.readRecords('BloodGlucose', { timeRangeFilter: timeRange });
    
    if (!result || result.records.length === 0) {
      return null;
    }

    // Get the most recent glucose reading
    const glucoseRecords = result.records as Array<{
      time?: string;
      level?: { inMilligramsPerDeciliter?: number; inMillimolesPerLiter?: number };
    }>;
    glucoseRecords.sort((a, b) => {
      const timeA = a.time ? new Date(a.time).getTime() : 0;
      const timeB = b.time ? new Date(b.time).getTime() : 0;
      return timeB - timeA; // Most recent first
    });

    const mostRecent = glucoseRecords[0];
    if (mostRecent.level?.inMilligramsPerDeciliter !== undefined) {
      return {
        value: mostRecent.level.inMilligramsPerDeciliter,
        timestamp: mostRecent.time ? new Date(mostRecent.time) : new Date(),
      };
    }

    return null;
  } catch (error) {
    console.error('Error fetching glucose:', error);
    return null;
  }
}

/**
 * Determine glucose status based on value
 */
function getGlucoseStatus(glucose: number | null): 'low' | 'normal' | 'high' | null {
  if (glucose === null) return null;
  if (glucose < 70) return 'low';
  if (glucose > 180) return 'high';
  return 'normal';
}

/**
 * Fetch all health metrics from Health Connect
 */
export async function fetchHealthConnectMetrics(): Promise<HealthConnectMetrics> {
  if (Platform.OS !== 'android') {
    return {
      steps: null,
      exerciseMinutes: null,
      sleepHours: null,
      hydrationLiters: null,
      weightKg: null,
      bloodPressure: null,
      glucose: null,
      lastGlucoseCheck: null,
      glucoseStatus: null,
    };
  }

  try {
    const isAvailable = await isHealthConnectAvailable();
    if (!isAvailable) {
      console.warn('Health Connect is not available');
      return {
        steps: null,
        exerciseMinutes: null,
        sleepHours: null,
        hydrationLiters: null,
        weightKg: null,
        bloodPressure: null,
        glucose: null,
        lastGlucoseCheck: null,
        glucoseStatus: null,
      };
    }

    const permissions = await checkHealthConnectPermissions();

    // Fetch all metrics in parallel (only if permissions are granted)
    const [
      steps,
      exercise,
      sleep,
      hydration,
      weight,
      bloodPressure,
      glucoseData,
    ] = await Promise.all([
      permissions.steps ? fetchStepsToday() : Promise.resolve(null),
      permissions.exercise ? fetchExerciseToday() : Promise.resolve(null),
      permissions.sleep ? fetchSleepLastNight() : Promise.resolve(null),
      permissions.hydration ? fetchHydrationToday() : Promise.resolve(null),
      permissions.weight ? fetchWeight() : Promise.resolve(null),
      permissions.bloodPressure ? fetchBloodPressure() : Promise.resolve(null),
      permissions.glucose ? fetchGlucose() : Promise.resolve(null),
    ]);

    const glucose = glucoseData?.value || null;
    const lastGlucoseCheck = glucoseData?.timestamp || null;
    const glucoseStatus = getGlucoseStatus(glucose);

    return {
      steps,
      exerciseMinutes: exercise,
      sleepHours: sleep,
      hydrationLiters: hydration,
      weightKg: weight,
      bloodPressure,
      glucose,
      lastGlucoseCheck,
      glucoseStatus,
    };
  } catch (error) {
    console.error('Error fetching Health Connect metrics:', error);
    return {
      steps: null,
      exerciseMinutes: null,
      sleepHours: null,
      hydrationLiters: null,
      weightKg: null,
      bloodPressure: null,
      glucose: null,
      lastGlucoseCheck: null,
      glucoseStatus: null,
    };
  }
}

