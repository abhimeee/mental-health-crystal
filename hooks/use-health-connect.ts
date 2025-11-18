import {
    HealthConnectMetrics,
    HealthConnectPermissions,
    checkHealthConnectPermissions,
    fetchHealthConnectMetrics,
    isHealthConnectAvailable,
    requestHealthConnectPermissions,
} from '@/services/health-connect';
import { useCallback, useEffect, useState } from 'react';
import { Platform } from 'react-native';

export interface UseHealthConnectReturn {
  isAvailable: boolean;
  permissions: HealthConnectPermissions;
  metrics: HealthConnectMetrics | null;
  isLoading: boolean;
  error: string | null;
  requestPermissions: () => Promise<void>;
  refreshMetrics: () => Promise<void>;
  hasAllPermissions: boolean;
}

/**
 * Hook for managing Health Connect integration
 * 
 * This hook provides:
 * - Health Connect availability status
 * - Permission management
 * - Health metrics fetching
 * - Automatic refresh on mount and permission changes
 */
export function useHealthConnect(): UseHealthConnectReturn {
  const [isAvailable, setIsAvailable] = useState(false);
  const [permissions, setPermissions] = useState<HealthConnectPermissions>({
    steps: false,
    exercise: false,
    sleep: false,
    hydration: false,
    weight: false,
    bloodPressure: false,
    glucose: false,
  });
  const [metrics, setMetrics] = useState<HealthConnectMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Check availability on mount
  useEffect(() => {
    const checkAvailability = async () => {
      if (Platform.OS !== 'android') {
        setIsAvailable(false);
        setIsLoading(false);
        return;
      }

      try {
        const available = await isHealthConnectAvailable();
        setIsAvailable(available);
        
        if (available) {
          const currentPermissions = await checkHealthConnectPermissions();
          setPermissions(currentPermissions);
        }
      } catch (err) {
        console.error('Error checking Health Connect availability:', err);
        setError('Failed to check Health Connect availability');
        setIsAvailable(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAvailability();
  }, []);

  // Request permissions
  const requestPermissions = useCallback(async () => {
    if (Platform.OS !== 'android' || !isAvailable) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const granted = await requestHealthConnectPermissions();
      setPermissions(granted);
      
      // If permissions were granted, fetch metrics
      if (Object.values(granted).some((p) => p === true)) {
        await refreshMetrics();
      }
    } catch (err) {
      console.error('Error requesting permissions:', err);
      setError('Failed to request permissions');
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable]);

  // Fetch metrics
  const refreshMetrics = useCallback(async () => {
    if (Platform.OS !== 'android' || !isAvailable) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const healthMetrics = await fetchHealthConnectMetrics();
      setMetrics(healthMetrics);
    } catch (err) {
      console.error('Error fetching metrics:', err);
      setError('Failed to fetch health data');
      setMetrics(null);
    } finally {
      setIsLoading(false);
    }
  }, [isAvailable]);

  // Auto-refresh metrics when permissions change
  useEffect(() => {
    if (isAvailable && Object.values(permissions).some((p) => p === true)) {
      refreshMetrics();
    }
  }, [permissions, isAvailable, refreshMetrics]);

  // Check if all essential permissions are granted
  const hasAllPermissions = 
    permissions.steps &&
    permissions.exercise &&
    permissions.sleep &&
    permissions.hydration &&
    permissions.weight &&
    permissions.bloodPressure &&
    permissions.glucose;

  return {
    isAvailable,
    permissions,
    metrics,
    isLoading,
    error,
    requestPermissions,
    refreshMetrics,
    hasAllPermissions,
  };
}

