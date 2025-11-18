import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

interface Meal {
  id: string;
  name: string;
  calories: number;
  time: Date;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
}

// Generate mock meals data
const generateMockMeals = (): Meal[] => {
  const now = new Date();
  const meals: Meal[] = [];
  
  // Today's meals
  const today = new Date(now);
  today.setHours(8, 30, 0, 0);
  meals.push({
    id: '1',
    name: 'Avocado Toast & Eggs',
    calories: 420,
    time: today,
    mealType: 'breakfast',
  });

  today.setHours(13, 15, 0, 0);
  meals.push({
    id: '2',
    name: 'Grilled Chicken Salad',
    calories: 380,
    time: today,
    mealType: 'lunch',
  });

  today.setHours(19, 0, 0, 0);
  meals.push({
    id: '3',
    name: 'Salmon & Vegetables',
    calories: 520,
    time: today,
    mealType: 'dinner',
  });

  // Yesterday's meals
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(9, 0, 0, 0);
  meals.push({
    id: '4',
    name: 'Greek Yogurt & Berries',
    calories: 280,
    time: yesterday,
    mealType: 'breakfast',
  });

  yesterday.setHours(12, 45, 0, 0);
  meals.push({
    id: '5',
    name: 'Quinoa Bowl',
    calories: 450,
    time: yesterday,
    mealType: 'lunch',
  });

  yesterday.setHours(18, 30, 0, 0);
  meals.push({
    id: '6',
    name: 'Pasta Primavera',
    calories: 580,
    time: yesterday,
    mealType: 'dinner',
  });

  return meals.sort((a, b) => b.time.getTime() - a.time.getTime());
};

export default function MealsScreen() {
  const [meals] = useState<Meal[]>(generateMockMeals());

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date) => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const getMealTypeIcon = (mealType: Meal['mealType']) => {
    switch (mealType) {
      case 'breakfast':
        return 'sunrise';
      case 'lunch':
        return 'sun.max';
      case 'dinner':
        return 'moon';
      case 'snack':
        return 'leaf';
      default:
        return 'fork.knife';
    }
  };

  const getMealTypeColor = (mealType: Meal['mealType']) => {
    switch (mealType) {
      case 'breakfast':
        return '#FF9800';
      case 'lunch':
        return '#4CAF50';
      case 'dinner':
        return '#2196F3';
      case 'snack':
        return '#9C27B0';
      default:
        return '#666';
    }
  };

  const totalCalories = meals.reduce((sum, meal) => sum + meal.calories, 0);

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with Summary */}
        <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
          <ThemedText style={styles.headerTitle}>Meals</ThemedText>
          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <ThemedText style={styles.summaryLabel}>Total Calories</ThemedText>
              <ThemedText style={styles.summaryValue}>{totalCalories}</ThemedText>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <ThemedText style={styles.summaryLabel}>Meals Today</ThemedText>
              <ThemedText style={styles.summaryValue}>
                {meals.filter(m => {
                  const today = new Date();
                  return m.time.toDateString() === today.toDateString();
                }).length}
              </ThemedText>
            </View>
          </View>
        </Animated.View>

        {/* Log New Meal Button */}
        <Animated.View entering={FadeInUp.duration(600).delay(100)} style={styles.buttonContainer}>
          <Button
            title="Log New Meal"
            onPress={() => {
              // TODO: Open meal logging modal/screen
            }}
            fullWidth
            icon="add-circle"
            style={styles.logButton}
          />
        </Animated.View>

        {/* Meal List */}
        <Animated.View entering={FadeInUp.duration(600).delay(200)} style={styles.mealsContainer}>
          {meals.map((meal, index) => {
            const mealColor = getMealTypeColor(meal.mealType);
            const isToday = meal.time.toDateString() === new Date().toDateString();
            
            return (
              <Animated.View
                key={meal.id}
                entering={FadeInUp.duration(400).delay(300 + index * 50)}
              >
                <Card variant="elevated" style={styles.mealCard}>
                  <View style={styles.mealContent}>
                    <View style={[styles.mealIconContainer, { backgroundColor: `${mealColor}15` }]}>
                      <IconSymbol
                        name={getMealTypeIcon(meal.mealType)}
                        size={24}
                        color={mealColor}
                      />
                    </View>
                    <View style={styles.mealInfo}>
                      <ThemedText style={styles.mealName}>{meal.name}</ThemedText>
                      <View style={styles.mealMeta}>
                        <ThemedText style={styles.mealTime}>
                          {isToday ? formatTime(meal.time) : formatDate(meal.time)}
                        </ThemedText>
                        <View style={styles.mealDot} />
                        <ThemedText style={styles.mealType}>
                          {meal.mealType.charAt(0).toUpperCase() + meal.mealType.slice(1)}
                        </ThemedText>
                      </View>
                    </View>
                    <View style={styles.caloriesContainer}>
                      <ThemedText style={styles.caloriesValue}>{meal.calories}</ThemedText>
                      <ThemedText style={styles.caloriesUnit}>kcal</ThemedText>
                    </View>
                  </View>
                </Card>
              </Animated.View>
            );
          })}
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
    paddingTop: 20,
    paddingBottom: 24,
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '800',
    color: '#2C3E50',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  summaryCard: {
    flexDirection: 'row',
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 20,
    gap: 20,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#888',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 6,
  },
  summaryValue: {
    fontSize: 28,
    fontWeight: '800',
    color: '#FF6B6B',
    letterSpacing: -0.5,
  },
  summaryDivider: {
    width: 1,
    backgroundColor: '#E0E0E0',
  },
  buttonContainer: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  logButton: {
    // Button styles handled by Button component
  },
  mealsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  mealCard: {
    marginBottom: 12,
  },
  mealContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  mealIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mealInfo: {
    flex: 1,
    minWidth: 0,
  },
  mealName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#2C3E50',
    marginBottom: 6,
  },
  mealMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mealTime: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  mealDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CCC',
  },
  mealType: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  caloriesContainer: {
    alignItems: 'flex-end',
  },
  caloriesValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#2C3E50',
    letterSpacing: -0.3,
  },
  caloriesUnit: {
    fontSize: 11,
    color: '#888',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginTop: 2,
  },
});

