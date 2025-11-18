import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import Animated, {
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withSpring,
    withTiming,
} from 'react-native-reanimated';

export interface MetricData {
  id: string;
  title: string;
  value: string | number;
  unit: string;
  subtitle?: string;
  trend?: 'up' | 'down' | 'stable';
  status?: 'good' | 'warning' | 'critical';
  animal: string; // emoji for animal
  color: string;
  icon: string;
}

interface MetricCardProps {
  metric: MetricData;
  index: number;
  onPress?: () => void;
}

export function MetricCard({ metric, index, onPress }: MetricCardProps) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);
  const rotate = useSharedValue(-5);
  const bounce = useSharedValue(0);
  const animalScale = useSharedValue(1);

  useEffect(() => {
    // Staggered entrance animation
    const delay = index * 100;
    
    setTimeout(() => {
      scale.value = withSpring(1, { damping: 12, stiffness: 100 });
      opacity.value = withTiming(1, { duration: 400 });
      rotate.value = withSpring(0, { damping: 12, stiffness: 100 });
    }, delay);

    // Continuous animal bounce animation
    animalScale.value = withRepeat(
      withSequence(
        withTiming(1.1, { duration: 800 }),
        withTiming(1, { duration: 800 })
      ),
      -1,
      true
    );
  }, [index]);

  const cardStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  const animalStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: animalScale.value },
      { translateY: bounce.value },
    ],
  }));

  const getStatusColor = () => {
    switch (metric.status) {
      case 'good':
        return '#4CAF50';
      case 'warning':
        return '#FF9800';
      case 'critical':
        return '#FF6B6B';
      default:
        return metric.color;
    }
  };

  const getTrendIcon = () => {
    switch (metric.trend) {
      case 'up':
        return 'trending-up';
      case 'down':
        return 'trending-down';
      default:
        return 'remove';
    }
  };

  const getTrendColor = () => {
    switch (metric.trend) {
      case 'up':
        return metric.status === 'good' ? '#4CAF50' : '#FF9800';
      case 'down':
        return metric.status === 'good' ? '#4CAF50' : '#FF6B6B';
      default:
        return '#9E9E9E';
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={styles.touchable}
    >
      <Animated.View
        style={[
          styles.card,
          { borderLeftColor: getStatusColor() },
          cardStyle,
        ]}
      >
        {/* Animal Icon */}
        <Animated.View style={[styles.animalContainer, animalStyle]}>
          <ThemedText style={styles.animalEmoji}>
            {metric.animal}
          </ThemedText>
        </Animated.View>

        {/* Content */}
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Ionicons
                name={metric.icon}
                size={20}
                color={getStatusColor()}
                style={styles.icon}
              />
              <ThemedText style={styles.title} numberOfLines={1}>
                {metric.title}
              </ThemedText>
            </View>
            {metric.trend && (
              <Ionicons
                name={getTrendIcon()}
                size={16}
                color={getTrendColor()}
              />
            )}
          </View>

          <View style={styles.valueContainer}>
            <ThemedText style={[styles.value, { color: getStatusColor() }]}>
              {metric.value}
            </ThemedText>
            <ThemedText style={styles.unit}>{metric.unit}</ThemedText>
          </View>

          {metric.subtitle && (
            <ThemedText style={styles.subtitle} numberOfLines={1}>
              {metric.subtitle}
            </ThemedText>
          )}
        </View>

        {/* Decorative gradient overlay */}
        <View
          style={[
            styles.gradientOverlay,
            { backgroundColor: `${getStatusColor()}10` },
          ]}
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  touchable: {
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    overflow: 'hidden',
  },
  animalContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#F5F5F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
    borderWidth: 3,
    borderColor: '#E0E0E0',
  },
  animalEmoji: {
    fontSize: 40,
  },
  content: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    flex: 1,
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  value: {
    fontSize: 32,
    fontWeight: 'bold',
    marginRight: 8,
  },
  unit: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  subtitle: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 100,
    height: 100,
    borderRadius: 50,
    opacity: 0.3,
  },
});

