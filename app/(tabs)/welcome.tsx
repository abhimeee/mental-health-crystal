import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { PetCharacter } from '@/components/pet-character';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { VoiceButton } from '@/components/voice-button';
import { usePetAI } from '@/contexts/PetAIContext';
import { Ionicons } from '@expo/vector-icons';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

export default function WelcomeScreen() {
  const { message, refreshMessage } = usePetAI();

  const handleVoicePress = () => {
    // TODO: Implement voice interaction with LLM
    console.log('Voice button pressed');
    refreshMessage();
  };

  const handleGetStarted = () => {
    // TODO: Navigate to onboarding or main app
    console.log('Get started pressed');
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
          <ThemedText style={styles.title} type="title">
            Meet Your New Buddy!
          </ThemedText>
          <ThemedText style={styles.subtitle}>
            Your pet grows with you as you take care of yourself!
          </ThemedText>
        </Animated.View>

        {/* Pet Character */}
        <Animated.View entering={FadeInUp.duration(800).delay(200)} style={styles.petContainer}>
          <View style={styles.petWrapper}>
            <PetCharacter size={150} />
          </View>
        </Animated.View>

        {/* Welcome Message */}
        <Animated.View entering={FadeInUp.duration(600).delay(400)}>
          <Card variant="elevated" style={styles.messageContainer}>
            <ThemedText style={styles.message}>
              {message || "Hi there! 👋 I'm your diabetes buddy! I'm here to help you on your journey. When you take insulin on time, eat healthy meals, and check your glucose, I'll grow and become even more awesome! 🌟"}
            </ThemedText>
          </Card>
        </Animated.View>

        {/* Voice Button */}
        <Animated.View entering={FadeInUp.duration(600).delay(600)} style={styles.voiceSection}>
          <ThemedText style={styles.voiceTitle} type="subtitle">
            Ask me anything!
          </ThemedText>
          <ThemedText style={styles.voiceDescription}>
            Tap the microphone to talk to me. I can answer questions about diabetes, 
            help you log meals, and remind you about your health goals!
          </ThemedText>
          <VoiceButton onPress={handleVoicePress} size={100} />
        </Animated.View>

        {/* Features */}
        <Animated.View entering={FadeInUp.duration(600).delay(800)} style={styles.featuresContainer}>
          <Card variant="elevated" style={styles.feature}>
            <View style={styles.featureIcon}>
              <Ionicons name="heart" size={32} color="#FF6B6B" />
            </View>
            <ThemedText style={styles.featureTitle}>Stay Healthy</ThemedText>
            <ThemedText style={styles.featureText}>
              Track your glucose and insulin with fun games
            </ThemedText>
          </Card>

          <Card variant="elevated" style={styles.feature}>
            <View style={styles.featureIcon}>
              <Ionicons name="restaurant" size={32} color="#4ECDC4" />
            </View>
            <ThemedText style={styles.featureTitle}>Log Meals</ThemedText>
            <ThemedText style={styles.featureText}>
              Count calories and carbs in a fun, gamified way
            </ThemedText>
          </Card>

          <Card variant="elevated" style={styles.feature}>
            <View style={styles.featureIcon}>
              <Ionicons name="trending-up" size={32} color="#FFD93D" />
            </View>
            <ThemedText style={styles.featureTitle}>Watch Me Grow</ThemedText>
            <ThemedText style={styles.featureText}>
              Your pet grows as you reach your health goals!
            </ThemedText>
          </Card>
        </Animated.View>

        {/* CTA Button */}
        <Animated.View entering={FadeInUp.duration(600).delay(1000)}>
          <Button
            title="Let's Start Your Journey!"
            onPress={handleGetStarted}
            size="large"
            icon="sparkles-outline"
            fullWidth
            style={styles.ctaButton}
          />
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
    padding: 24,
    paddingTop: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 42,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
    color: '#FF6B6B',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 18,
    textAlign: 'center',
    color: '#666',
    paddingHorizontal: 20,
    fontWeight: '500',
  },
  petContainer: {
    marginVertical: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petWrapper: {
    backgroundColor: 'rgba(255, 107, 107, 0.05)',
    borderRadius: 100,
    padding: 24,
  },
  messageContainer: {
    marginBottom: 32,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
    maxWidth: '100%',
  },
  message: {
    fontSize: 17,
    lineHeight: 26,
    textAlign: 'center',
    color: '#2C3E50',
    fontWeight: '500',
  },
  voiceSection: {
    alignItems: 'center',
    marginBottom: 40,
    width: '100%',
  },
  voiceTitle: {
    fontSize: 24,
    marginBottom: 8,
    color: '#4CAF50',
  },
  voiceDescription: {
    fontSize: 14,
    textAlign: 'center',
    color: '#666',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  featuresContainer: {
    width: '100%',
    gap: 16,
    marginBottom: 32,
  },
  feature: {
    padding: 24,
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  featureIcon: {
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
    color: '#2C3E50',
    letterSpacing: 0.3,
  },
  featureText: {
    fontSize: 15,
    textAlign: 'center',
    color: '#666',
    lineHeight: 22,
    fontWeight: '500',
  },
  ctaButton: {
    marginBottom: 20,
  },
});

