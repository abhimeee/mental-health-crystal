import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface PetCharacterProps {
  size?: number;
}

export function PetCharacter({ size = 80 }: PetCharacterProps) {
  const bounceY = useSharedValue(0);
  const pulse = useSharedValue(1);
  const rotate = useSharedValue(0);
  const eyeScale = useSharedValue(1); // For blinking animation

  useEffect(() => {
    // Gentle bouncing animation
    bounceY.value = withRepeat(
      withTiming(-10, { duration: 1000 }),
      -1,
      true
    );

    // Pulse animation
    pulse.value = withRepeat(
      withTiming(1.1, { duration: 1500 }),
      -1,
      true
    );

    // Gentle rotation
    rotate.value = withRepeat(
      withTiming(5, { duration: 2000 }),
      -1,
      true
    );

    // Blinking animation - blink every 2-4 seconds
    const startBlinking = () => {
      const blinkInterval = 2000 + Math.random() * 2000; // 2-4 seconds
      setTimeout(() => {
        eyeScale.value = withSequence(
          withTiming(0.1, { duration: 100 }), // Close eyes
          withTiming(1, { duration: 100 }), // Open eyes
          withTiming(0.1, { duration: 80 }), // Quick double blink
          withTiming(1, { duration: 80 })
        );
        startBlinking(); // Schedule next blink
      }, blinkInterval);
    };
    startBlinking();
  }, []);

  const bounceStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: bounceY.value },
      { scale: pulse.value },
      { rotate: `${rotate.value}deg` },
    ],
  }));

  const eyeBlinkStyle = useAnimatedStyle(() => ({
    transform: [{ scaleY: eyeScale.value }],
  }));

  return (
    <Animated.View style={[styles.container, bounceStyle]}>
      {/* Pet Body - Cute circular creature */}
      <View style={[styles.body, { width: size, height: size }]}>
        {/* Main body circle */}
        <View style={[styles.bodyCircle, { width: size, height: size }]} />
        
        {/* Eyes */}
        <Animated.View style={[styles.eyesContainer, eyeBlinkStyle]}>
          <View style={[styles.eye, { width: size * 0.15, height: size * 0.15 }]} />
          <View style={[styles.eye, { width: size * 0.15, height: size * 0.15 }]} />
        </Animated.View>

        {/* Smile */}
        <View style={[styles.smile, { width: size * 0.4, height: size * 0.2 }]} />

        {/* Cute accessories - could be customized based on progress */}
        <View style={[styles.cheek, styles.cheekLeft, { width: size * 0.12, height: size * 0.12 }]} />
        <View style={[styles.cheek, styles.cheekRight, { width: size * 0.12, height: size * 0.12 }]} />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bodyCircle: {
    backgroundColor: '#FFB6C1', // Light pink
    borderRadius: 999,
    borderWidth: 4,
    borderColor: '#FF91A4',
    shadowColor: '#FFB6C1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  eyesContainer: {
    position: 'absolute',
    flexDirection: 'row',
    gap: 20,
    top: '35%',
  },
  eye: {
    backgroundColor: '#2C3E50',
    borderRadius: 999,
    borderWidth: 2,
    borderColor: '#34495E',
  },
  smile: {
    position: 'absolute',
    top: '55%',
    borderBottomWidth: 4,
    borderBottomColor: '#2C3E50',
    borderLeftWidth: 4,
    borderLeftColor: '#2C3E50',
    borderRightWidth: 4,
    borderRightColor: '#2C3E50',
    borderBottomLeftRadius: 999,
    borderBottomRightRadius: 999,
    borderTopWidth: 0,
  },
  cheek: {
    position: 'absolute',
    backgroundColor: '#FFC0CB',
    borderRadius: 999,
    top: '50%',
  },
  cheekLeft: {
    left: '10%',
  },
  cheekRight: {
    right: '10%',
  },
});

