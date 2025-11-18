import { MetricCard, MetricData } from '@/components/metric-card';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { usePetAI } from '@/contexts/PetAIContext';
import { useHealthConnect } from '@/hooks/use-health-connect';
import React, { useEffect, useMemo } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

// Generate mock metrics data for type 1 diabetes
function generateMockMetrics(): MetricData[] {
  const now = new Date();
  const currentHour = now.getHours();
  
  return [
    {
      id: 'glucose',
      title: 'Current Glucose',
      value: Math.round(85 + Math.random() * 40), // 85-125 mg/dL
      unit: 'mg/dL',
      subtitle: 'Last checked 5 min ago',
      trend: 'stable',
      status: 'good',
      animal: '🦁',
      color: '#4CAF50',
      icon: 'water',
    },
    {
      id: 'time-in-range',
      title: 'Time in Range',
      value: 87,
      unit: '%',
      subtitle: 'Last 24 hours',
      trend: 'up',
      status: 'good',
      animal: '🐯',
      color: '#4CAF50',
      icon: 'checkmark-circle',
    },
    {
      id: 'insulin-basal',
      title: 'Basal Insulin',
      value: 24,
      unit: 'units',
      subtitle: 'Daily total',
      trend: 'stable',
      status: 'good',
      animal: '🐻',
      color: '#2196F3',
      icon: 'hourglass',
    },
    {
      id: 'insulin-bolus',
      title: 'Bolus Insulin',
      value: 12,
      unit: 'units',
      subtitle: 'Today',
      trend: 'up',
      status: 'good',
      animal: '🐨',
      color: '#2196F3',
      icon: 'flash',
    },
    {
      id: 'carbs',
      title: 'Carbohydrates',
      value: 145,
      unit: 'g',
      subtitle: 'Today',
      trend: 'stable',
      status: 'good',
      animal: '🦊',
      color: '#FF9800',
      icon: 'restaurant',
    },
    {
      id: 'steps',
      title: 'Steps',
      value: 8247,
      unit: 'steps',
      subtitle: 'Today',
      trend: 'up',
      status: 'good',
      animal: '🐺',
      color: '#9C27B0',
      icon: 'footsteps',
    },
    {
      id: 'exercise',
      title: 'Exercise',
      value: 35,
      unit: 'min',
      subtitle: 'Today',
      trend: 'up',
      status: 'good',
      animal: '🐆',
      color: '#9C27B0',
      icon: 'bicycle',
    },
    {
      id: 'a1c',
      title: 'Estimated A1C',
      value: 6.8,
      unit: '%',
      subtitle: 'Based on CGM data',
      trend: 'down',
      status: 'good',
      animal: '🦅',
      color: '#4CAF50',
      icon: 'analytics',
    },
    {
      id: 'hypos',
      title: 'Low Episodes',
      value: 1,
      unit: 'today',
      subtitle: 'In target range',
      trend: 'stable',
      status: 'good',
      animal: '🐬',
      color: '#4CAF50',
      icon: 'arrow-down-circle',
    },
    {
      id: 'hypers',
      title: 'High Episodes',
      value: 2,
      unit: 'today',
      subtitle: 'Slightly elevated',
      trend: 'down',
      status: 'warning',
      animal: '🐘',
      color: '#FF9800',
      icon: 'arrow-up-circle',
    },
    {
      id: 'weight',
      title: 'Weight',
      value: 68.5,
      unit: 'kg',
      subtitle: 'This morning',
      trend: 'stable',
      status: 'good',
      animal: '🐼',
      color: '#607D8B',
      icon: 'scale',
    },
    {
      id: 'sleep',
      title: 'Sleep',
      value: 7.5,
      unit: 'hours',
      subtitle: 'Last night',
      trend: 'up',
      status: 'good',
      animal: '🦉',
      color: '#673AB7',
      icon: 'moon',
    },
    {
      id: 'hydration',
      title: 'Water Intake',
      value: 1.8,
      unit: 'L',
      subtitle: 'Today',
      trend: 'up',
      status: 'good',
      animal: '🐋',
      color: '#00BCD4',
      icon: 'water',
    },
    {
      id: 'blood-pressure',
      title: 'Blood Pressure',
      value: '118/75',
      unit: 'mmHg',
      subtitle: 'This morning',
      trend: 'stable',
      status: 'good',
      animal: '🐢',
      color: '#4CAF50',
      icon: 'heart',
    },
    {
      id: 'avg-glucose',
      title: 'Avg Glucose',
      value: 112,
      unit: 'mg/dL',
      subtitle: 'Last 7 days',
      trend: 'down',
      status: 'good',
      animal: '🦒',
      color: '#4CAF50',
      icon: 'stats-chart',
    },
  ];
}

export default function MetricsScreen() {
  const { updateMetrics } = usePetAI();
  const {
    isAvailable,
    permissions,
    metrics: healthMetrics,
    isLoading: isHealthLoading,
    error: healthError,
    requestPermissions,
    refreshMetrics,
  } = useHealthConnect();

  // Generate base mock metrics (fallback)
  const mockMetrics = useMemo(() => generateMockMetrics(), []);

  // Merge real Health Connect data with mock data
  const metrics = useMemo(() => {
    const merged = [...mockMetrics];

    // Update with real data if available
    if (healthMetrics) {
      // Update glucose
      const glucoseMetric = merged.find((m) => m.id === 'glucose');
      if (glucoseMetric && healthMetrics.glucose !== null) {
        glucoseMetric.value = Math.round(healthMetrics.glucose);
        if (healthMetrics.lastGlucoseCheck) {
          const minutesAgo = Math.floor(
            (Date.now() - healthMetrics.lastGlucoseCheck.getTime()) / (1000 * 60)
          );
          glucoseMetric.subtitle = `Last checked ${minutesAgo} min ago`;
        }
        // Update status based on real glucose status
        if (healthMetrics.glucoseStatus === 'low') {
          glucoseMetric.status = 'critical';
        } else if (healthMetrics.glucoseStatus === 'high') {
          glucoseMetric.status = 'warning';
        } else {
          glucoseMetric.status = 'good';
        }
      }

      // Update steps
      const stepsMetric = merged.find((m) => m.id === 'steps');
      if (stepsMetric && healthMetrics.steps !== null) {
        stepsMetric.value = healthMetrics.steps;
        stepsMetric.subtitle = 'Today (Health Connect)';
      }

      // Update exercise
      const exerciseMetric = merged.find((m) => m.id === 'exercise');
      if (exerciseMetric && healthMetrics.exerciseMinutes !== null) {
        exerciseMetric.value = Math.round(healthMetrics.exerciseMinutes);
        exerciseMetric.subtitle = 'Today (Health Connect)';
      }

      // Update sleep
      const sleepMetric = merged.find((m) => m.id === 'sleep');
      if (sleepMetric && healthMetrics.sleepHours !== null) {
        sleepMetric.value = healthMetrics.sleepHours;
        sleepMetric.subtitle = 'Last night (Health Connect)';
      }

      // Update hydration
      const hydrationMetric = merged.find((m) => m.id === 'hydration');
      if (hydrationMetric && healthMetrics.hydrationLiters !== null) {
        hydrationMetric.value = healthMetrics.hydrationLiters;
        hydrationMetric.subtitle = 'Today (Health Connect)';
      }

      // Update weight
      const weightMetric = merged.find((m) => m.id === 'weight');
      if (weightMetric && healthMetrics.weightKg !== null) {
        weightMetric.value = healthMetrics.weightKg;
        weightMetric.subtitle = 'Recent (Health Connect)';
      }

      // Update blood pressure
      const bpMetric = merged.find((m) => m.id === 'blood-pressure');
      if (bpMetric && healthMetrics.bloodPressure) {
        bpMetric.value = `${healthMetrics.bloodPressure.systolic}/${healthMetrics.bloodPressure.diastolic}`;
        bpMetric.subtitle = 'Recent (Health Connect)';
      }
    }

    return merged;
  }, [mockMetrics, healthMetrics]);

  // Update AI context with current metrics
  useEffect(() => {
    const glucoseMetric = metrics.find((m) => m.id === 'glucose');
    const timeInRangeMetric = metrics.find((m) => m.id === 'time-in-range');
    const basalMetric = metrics.find((m) => m.id === 'insulin-basal');
    const bolusMetric = metrics.find((m) => m.id === 'insulin-bolus');
    const carbsMetric = metrics.find((m) => m.id === 'carbs');
    const stepsMetric = metrics.find((m) => m.id === 'steps');
    const exerciseMetric = metrics.find((m) => m.id === 'exercise');
    const sleepMetric = metrics.find((m) => m.id === 'sleep');
    const hydrationMetric = metrics.find((m) => m.id === 'hydration');

    // Determine glucose status
    let glucoseStatus: 'low' | 'normal' | 'high' = 'normal';
    if (glucoseMetric && typeof glucoseMetric.value === 'number') {
      if (glucoseMetric.value < 70) {
        glucoseStatus = 'low';
      } else if (glucoseMetric.value > 180) {
        glucoseStatus = 'high';
      }
    }

    updateMetrics({
      glucose: typeof glucoseMetric?.value === 'number' ? glucoseMetric.value : undefined,
      glucoseStatus,
      timeInRange: typeof timeInRangeMetric?.value === 'number' ? timeInRangeMetric.value : undefined,
      basalInsulin: typeof basalMetric?.value === 'number' ? basalMetric.value : undefined,
      bolusInsulin: typeof bolusMetric?.value === 'number' ? bolusMetric.value : undefined,
      carbs: typeof carbsMetric?.value === 'number' ? carbsMetric.value : undefined,
      steps: typeof stepsMetric?.value === 'number' ? stepsMetric.value : undefined,
      exercise: typeof exerciseMetric?.value === 'number' ? exerciseMetric.value : undefined,
      sleep: typeof sleepMetric?.value === 'number' ? sleepMetric.value : undefined,
      hydration: typeof hydrationMetric?.value === 'number' ? hydrationMetric.value : undefined,
    });
  }, [metrics, updateMetrics]);

  const handleMetricPress = (metric: MetricData) => {
    // TODO: Navigate to detailed view
    console.log('Pressed metric:', metric.title);
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
          <ThemedText style={styles.headerTitle} type="title">
            Your Metrics
          </ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            Track your diabetes journey with Crystal's friends
          </ThemedText>
          
          {/* Health Connect Status */}
          <View style={styles.healthConnectStatus}>
            {isHealthLoading ? (
              <Button
                title="Loading..."
                onPress={() => {}}
                disabled
                variant="secondary"
                size="small"
              />
            ) : isAvailable ? (
              <>
                {Object.values(permissions).some((p) => p) ? (
                  <Button
                    title="Refresh from Health Connect"
                    onPress={refreshMetrics}
                    disabled={isHealthLoading}
                    variant="secondary"
                    size="small"
                    icon="refresh"
                  />
                ) : (
                  <Button
                    title="Connect to Health Connect"
                    onPress={requestPermissions}
                    disabled={isHealthLoading}
                    variant="secondary"
                    size="small"
                    icon="link-outline"
                  />
                )}
              </>
            ) : (
              <View style={styles.errorContainer}>
                <ThemedText style={styles.errorText}>
                  ⚠️ Health Connect not available
                </ThemedText>
                <ThemedText style={styles.errorSubtext}>
                  {Platform.OS === 'android' 
                    ? 'Install Health Connect from Play Store'
                    : 'Health Connect is Android-only'}
                </ThemedText>
                {healthError && (
                  <ThemedText style={styles.errorSubtext}>
                    Error: {healthError}
                  </ThemedText>
                )}
              </View>
            )}
          </View>
        </Animated.View>

        {/* Metrics Grid */}
        <Animated.View entering={FadeInUp.duration(600).delay(200)} style={styles.metricsContainer}>
          {metrics.map((metric, index) => (
            <MetricCard
              key={metric.id}
              metric={metric}
              index={index}
              onPress={() => handleMetricPress(metric)}
            />
          ))}
        </Animated.View>

        {/* Footer */}
        <Animated.View entering={FadeInUp.duration(600).delay(400)} style={styles.footer}>
          <ThemedText style={styles.footerText}>
            💚 Keep up the amazing work!
          </ThemedText>
        </Animated.View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    alignItems: 'center',
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 36,
    fontWeight: '800',
    marginBottom: 8,
    color: '#FF6B6B',
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
    fontWeight: '500',
  },
  metricsContainer: {
    marginTop: 8,
  },
  footer: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 18,
    color: '#FF6B6B',
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  healthConnectStatus: {
    marginTop: 8,
    alignItems: 'center',
  },
  errorContainer: {
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFB74D',
  },
  errorText: {
    color: '#E65100',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  errorSubtext: {
    color: '#E65100',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 2,
  },
});

