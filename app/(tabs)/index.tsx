import { CGMGraph } from '@/components/cgm-graph';
import { PetCharacter } from '@/components/pet-character';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { usePetAI } from '@/contexts/PetAIContext';
import React from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';

export default function HomeScreen() {
  const { message, isLoading, updateMetrics, refreshMessage } = usePetAI();

  const handleGlucoseChange = (glucose: number, status: 'low' | 'normal' | 'high') => {
    // Update metrics in the AI context
    updateMetrics({
      glucose,
      glucoseStatus: status,
    });
    
    // Refresh the message to get AI response
    refreshMessage();
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Pet Comment - Modern Chat Bubble */}
        <Animated.View
          entering={FadeInDown.duration(600).springify()}
          style={styles.chatBubbleContainer}
        >
          <Card variant="elevated" style={styles.chatBubbleCard}>
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#FF6B6B" />
                <ThemedText style={styles.loadingText}>Your buddy is thinking...</ThemedText>
              </View>
            ) : (
              <ThemedText style={styles.commentText}>
                {message}
              </ThemedText>
            )}
          </Card>
        </Animated.View>

        {/* Pet Character with Animation */}
        <Animated.View
          entering={FadeInUp.duration(800).delay(200).springify()}
          style={styles.petContainer}
        >
          <View style={styles.petWrapper}>
            <PetCharacter size={120} />
          </View>
        </Animated.View>

        {/* CGM Graph with Animation */}
        <Animated.View
          entering={FadeInUp.duration(600).delay(400).springify()}
        >
          <CGMGraph hours={6} onGlucoseChange={handleGlucoseChange} />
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
    flexGrow: 1,
    paddingTop: 16,
    paddingBottom: 24,
  },
  chatBubbleContainer: {
    marginHorizontal: 16,
    marginBottom: 16,
    alignItems: 'center',
  },
  chatBubbleCard: {
    backgroundColor: '#FFFFFF',
    minHeight: 70,
    justifyContent: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
    padding: 16,
    width: '100%',
  },
  commentText: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    color: '#2C3E50',
    fontWeight: '500',
    letterSpacing: 0.2,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  petContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginBottom: 12,
  },
  petWrapper: {
    backgroundColor: 'rgba(255, 107, 107, 0.05)',
    borderRadius: 100,
    padding: 16,
  },
});
