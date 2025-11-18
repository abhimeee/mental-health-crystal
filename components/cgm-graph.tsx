import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import React, { useMemo } from 'react';
import { Dimensions, StyleSheet, View, ViewStyle } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Animated, { FadeIn } from 'react-native-reanimated';

interface CGMGraphProps {
  hours?: number;
  onGlucoseChange?: (glucose: number, status: 'low' | 'normal' | 'high') => void;
}

// Generate realistic continuous CGM data for a full day
// Normal glucose range is typically 70-180 mg/dL
// CGM devices typically record every 5 minutes (288 readings per day)
function generateMockCGMData(hours: number = 24): { labels: string[]; data: number[]; timestamps: Date[] } {
  const minutesPerReading = 5; // CGM typically records every 5 minutes
  const totalReadings = (hours * 60) / minutesPerReading;
  const labels: string[] = [];
  const data: number[] = [];
  const timestamps: Date[] = [];
  
  const now = new Date();
  const startTime = new Date(now.getTime() - hours * 60 * 60 * 1000);
  
  // Meal times (in hours from start)
  const breakfastTime = 7; // 7 AM
  const lunchTime = 12.5; // 12:30 PM
  const dinnerTime = 18.5; // 6:30 PM
  
  for (let i = 0; i <= totalReadings; i++) {
    const minutesFromStart = i * minutesPerReading;
    const time = new Date(startTime.getTime() + minutesFromStart * 60 * 1000);
    const hoursFromStart = minutesFromStart / 60;
    const hourOfDay = time.getHours();
    const minutes = time.getMinutes();
    
    timestamps.push(time);
    
    // Show labels every 3 hours to avoid crowding
    const showLabel = i % (3 * 60 / minutesPerReading) === 0 || i === totalReadings;
    if (showLabel) {
      const label = `${hourOfDay.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
      labels.push(label);
    } else {
      labels.push('');
    }
    
    // Generate realistic glucose patterns throughout the day
    let baseGlucose = 95; // Fasting baseline
    
    // Morning fasting (4 AM - 7 AM): Lower, stable
    if (hourOfDay >= 4 && hourOfDay < 7) {
      baseGlucose = 85 + Math.sin(hoursFromStart * 0.1) * 5;
    }
    // Breakfast spike (7 AM - 10 AM): Rise and fall
    else if (hourOfDay >= 7 && hourOfDay < 10) {
      const timeSinceBreakfast = hoursFromStart - breakfastTime;
      baseGlucose = 85 + Math.min(60, timeSinceBreakfast * 25) - Math.max(0, (timeSinceBreakfast - 1.5) * 15);
    }
    // Mid-morning (10 AM - 12 PM): Stabilizing
    else if (hourOfDay >= 10 && hourOfDay < 12) {
      baseGlucose = 100 + Math.sin(hoursFromStart * 0.2) * 10;
    }
    // Lunch spike (12 PM - 3 PM): Rise and fall
    else if (hourOfDay >= 12 && hourOfDay < 15) {
      const timeSinceLunch = hoursFromStart - lunchTime;
      baseGlucose = 100 + Math.min(70, timeSinceLunch * 30) - Math.max(0, (timeSinceLunch - 1.5) * 20);
    }
    // Afternoon (3 PM - 6 PM): Stable
    else if (hourOfDay >= 15 && hourOfDay < 18) {
      baseGlucose = 110 + Math.sin(hoursFromStart * 0.15) * 15;
    }
    // Dinner spike (6 PM - 9 PM): Rise and fall
    else if (hourOfDay >= 18 && hourOfDay < 21) {
      const timeSinceDinner = hoursFromStart - dinnerTime;
      baseGlucose = 100 + Math.min(75, timeSinceDinner * 35) - Math.max(0, (timeSinceDinner - 1.5) * 25);
    }
    // Evening (9 PM - 12 AM): Gradual decline
    else if (hourOfDay >= 21 || hourOfDay < 0) {
      const eveningHours = hourOfDay >= 21 ? hourOfDay - 21 : hourOfDay + 3;
      baseGlucose = 120 - eveningHours * 5 + Math.sin(hoursFromStart * 0.1) * 8;
    }
    // Late night (12 AM - 4 AM): Low, stable
    else {
      baseGlucose = 85 + Math.sin(hoursFromStart * 0.08) * 8;
    }
    
    // Add natural variation and smooth transitions
    const smoothVariation = Math.sin(i * 0.05) * 8 + Math.sin(i * 0.12) * 5;
    const randomNoise = (Math.random() - 0.5) * 6; // Small random variation
    const glucoseValue = Math.max(70, Math.min(200, baseGlucose + smoothVariation + randomNoise));
    
    data.push(glucoseValue);
  }
  
  return { labels, data, timestamps };
}

export function CGMGraph({ hours = 24, onGlucoseChange }: CGMGraphProps) {
  const { labels, data, timestamps } = useMemo(() => generateMockCGMData(hours), [hours]);
  const screenWidth = Dimensions.get('window').width;
  const screenHeight = Dimensions.get('window').height;
  
  // Responsive sizing based on screen dimensions
  const isSmallScreen = screenWidth < 375;
  const horizontalMargin = isSmallScreen ? 16 : 24;
  const containerPadding = isSmallScreen ? 16 : 24;
  
  // Chart width accounts for container margin + padding on both sides
  const chartWidth = screenWidth - (horizontalMargin * 2) - (containerPadding * 2);
  // Responsive chart height - smaller on small screens
  const chartHeight = isSmallScreen 
    ? Math.min(180, screenHeight * 0.25)
    : Math.min(200, screenHeight * 0.28);

  // Calculate statistics
  const avgGlucose = data.reduce((sum, val) => sum + val, 0) / data.length;
  const minGlucose = Math.min(...data);
  const maxGlucose = Math.max(...data);
  const timeInRange = data.filter(val => val >= 70 && val <= 180).length / data.length * 100;

  // Dynamic color based on current glucose
  const getGlucoseColor = (glucose: number) => {
    if (glucose < 70) return '#FF6B6B'; // Red for low
    if (glucose > 180) return '#FF9800'; // Orange for high
    if (glucose > 140) return '#FFC107'; // Amber for elevated
    return '#4CAF50'; // Green for normal
  };

  const chartConfig = {
    backgroundColor: '#FFFFFF',
    backgroundGradientFrom: '#FFFFFF',
    backgroundGradientTo: '#FFFFFF',
    decimalPlaces: 0,
    color: (opacity = 1) => {
      const currentGlucose = data[data.length - 1];
      const color = getGlucoseColor(currentGlucose);
      // Convert hex to rgba
      const r = parseInt(color.slice(1, 3), 16);
      const g = parseInt(color.slice(3, 5), 16);
      const b = parseInt(color.slice(5, 7), 16);
      return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    },
    labelColor: (opacity = 1) => `rgba(100, 100, 100, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '2.5',
      strokeWidth: '2',
      stroke: '#FFFFFF',
    },
    propsForBackgroundLines: {
      strokeDasharray: '5, 5', // Dashed lines for subtlety
      stroke: '#F0F0F0',
      strokeWidth: 1,
    },
    fillShadowGradient: '#4CAF50',
    fillShadowGradientOpacity: 0.1,
  };

  // Calculate current glucose (last data point)
  const currentGlucose = data[data.length - 1];
  
  // Determine status color
  let statusColor = '#4CAF50'; // Green (normal)
  let statusText = 'Normal';
  let statusType: 'low' | 'normal' | 'high' = 'normal';
  
  if (currentGlucose < 70) {
    statusColor = '#FF6B6B'; // Red (low)
    statusText = 'Low';
    statusType = 'low';
  } else if (currentGlucose > 180) {
    statusColor = '#FF9800'; // Orange (high)
    statusText = 'High';
    statusType = 'high';
  }

  // Notify parent component of glucose change
  React.useEffect(() => {
    if (onGlucoseChange) {
      onGlucoseChange(currentGlucose, statusType);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentGlucose, statusType]);

  const containerStyle: ViewStyle = {
    ...styles.container,
    padding: containerPadding,
  };

  return (
    <Animated.View entering={FadeIn.duration(600)} style={{ marginHorizontal: horizontalMargin }}>
      <Card variant="elevated" style={containerStyle}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <ThemedText style={[styles.title, isSmallScreen && styles.titleSmall]} type="subtitle" numberOfLines={2}>
               Glucose
            </ThemedText>
            <ThemedText style={[styles.timeRange, isSmallScreen && styles.timeRangeSmall]}>
              Last {hours} hours
            </ThemedText>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: `${statusColor}15`, borderColor: statusColor }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <ThemedText style={[styles.status, { color: statusColor }]}>
              {statusText}
            </ThemedText>
          </View>
        </View>
        
        <View style={styles.currentReading}>
          <ThemedText style={[styles.glucoseValue, isSmallScreen && styles.glucoseValueSmall, { color: statusColor }]}>
            {Math.round(currentGlucose)}
          </ThemedText>
          <ThemedText style={[styles.unit, isSmallScreen && styles.unitSmall]}>mg/dL</ThemedText>
        </View>

        {/* Statistics Row */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <ThemedText style={[styles.statLabel, isSmallScreen && styles.statLabelSmall]}>Avg</ThemedText>
            <ThemedText style={[styles.statValue, isSmallScreen && styles.statValueSmall]}>{Math.round(avgGlucose)}</ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText style={[styles.statLabel, isSmallScreen && styles.statLabelSmall]}>Range</ThemedText>
            <ThemedText style={[styles.statValue, isSmallScreen && styles.statValueSmall]} numberOfLines={1}>
              {Math.round(minGlucose)}-{Math.round(maxGlucose)}
            </ThemedText>
          </View>
          <View style={styles.statItem}>
            <ThemedText style={[styles.statLabel, isSmallScreen && styles.statLabelSmall]}>In Range</ThemedText>
            <ThemedText style={[styles.statValue, isSmallScreen && styles.statValueSmall, { color: timeInRange >= 70 ? '#4CAF50' : '#FF9800' }]}>
              {Math.round(timeInRange)}%
            </ThemedText>
          </View>
        </View>
        
        <LineChart
          data={{
            labels,
            datasets: [
              {
                data,
                color: (opacity = 1) => {
                  const color = getGlucoseColor(data[data.length - 1]);
                  const r = parseInt(color.slice(1, 3), 16);
                  const g = parseInt(color.slice(3, 5), 16);
                  const b = parseInt(color.slice(5, 7), 16);
                  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
                },
                strokeWidth: 2.5,
              },
            ],
          }}
          width={chartWidth}
          height={chartHeight}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
          withInnerLines={true}
          withOuterLines={false}
          withVerticalLines={false}
          withHorizontalLines={true}
          withDots={false}
          withShadow={false}
          segments={4}
          fromZero={false}
          yAxisInterval={40}
        />
        
        {/* Reference lines */}
        <View style={styles.referenceLines}>
          <View style={styles.referenceLine}>
            <View style={[styles.referenceDot, { backgroundColor: '#FF6B6B' }]} />
            <ThemedText style={[styles.referenceText, isSmallScreen && styles.referenceTextSmall]} numberOfLines={1}>
              Low: 70
            </ThemedText>
          </View>
          <View style={styles.referenceLine}>
            <View style={[styles.referenceDot, { backgroundColor: '#4CAF50' }]} />
            <ThemedText style={[styles.referenceText, isSmallScreen && styles.referenceTextSmall]} numberOfLines={1}>
              Target: 70-180
            </ThemedText>
          </View>
          <View style={styles.referenceLine}>
            <View style={[styles.referenceDot, { backgroundColor: '#FF9800' }]} />
            <ThemedText style={[styles.referenceText, isSmallScreen && styles.referenceTextSmall]} numberOfLines={1}>
              High: 180
            </ThemedText>
          </View>
        </View>
      </Card>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    paddingBottom: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 12,
  },
  headerLeft: {
    flex: 1,
    minWidth: 0, // Allows text to shrink
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2C3E50',
    letterSpacing: 0.3,
    marginBottom: 4,
  },
  titleSmall: {
    fontSize: 16,
  },
  timeRange: {
    fontSize: 12,
    color: '#888',
    fontWeight: '500',
  },
  timeRangeSmall: {
    fontSize: 11,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 5,
    flexShrink: 0,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  status: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  currentReading: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 12,
    justifyContent: 'center',
  },
  glucoseValue: {
    fontSize: 42,
    fontWeight: '800',
    marginRight: 6,
    letterSpacing: -1,
  },
  glucoseValueSmall: {
    fontSize: 36,
  },
  unit: {
    fontSize: 15,
    color: '#666',
    fontWeight: '600',
  },
  unitSmall: {
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
    paddingVertical: 10,
    paddingHorizontal: 6,
    backgroundColor: '#F8F9FA',
    borderRadius: 10,
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
    minWidth: 0, // Allows content to shrink
    paddingHorizontal: 4,
  },
  statLabel: {
    fontSize: 10,
    color: '#888',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  statLabelSmall: {
    fontSize: 9,
  },
  statValue: {
    fontSize: 15,
    color: '#2C3E50',
    fontWeight: '700',
  },
  statValueSmall: {
    fontSize: 13,
  },
  chart: {
    marginVertical: 6,
    borderRadius: 12,
    overflow: 'hidden',
  },
  referenceLines: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
    flexWrap: 'wrap',
    gap: 8,
  },
  referenceLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    flexShrink: 1,
    minWidth: 0,
  },
  referenceDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    flexShrink: 0,
  },
  referenceText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
    flexShrink: 1,
  },
  referenceTextSmall: {
    fontSize: 10,
  },
});

