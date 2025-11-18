import { PetCharacter } from '@/components/pet-character';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Card } from '@/components/ui/card';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Input } from '@/components/ui/input';
import { usePetAI } from '@/contexts/PetAIContext';
import { ChatMessage, chatWithPet, generateProactiveNudge } from '@/services/pet-ai';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

const INSTALLATION_DATE_KEY = '@crystal_installation_date';

// Get or set installation date
async function getDaysSinceInstallation(): Promise<number> {
  try {
    const storedDate = await AsyncStorage.getItem(INSTALLATION_DATE_KEY);
    if (storedDate) {
      const installDate = new Date(storedDate);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - installDate.getTime());
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
      return Math.max(0, diffDays); // Ensure non-negative
    } else {
      // First time - set installation date
      const now = new Date().toISOString();
      await AsyncStorage.setItem(INSTALLATION_DATE_KEY, now);
      return 0;
    }
  } catch (error) {
    console.error('Error getting installation date:', error);
    // Fallback: return 0 if storage fails
    return 0;
  }
}

export default function PetScreen() {
  const { metrics, message, isLoading, refreshMessage } = usePetAI();
  const [daysSinceInstallation, setDaysSinceInstallation] = useState(0);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isChatting, setIsChatting] = useState(false);
  const [nudgeMessage, setNudgeMessage] = useState<string | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  // Load installation date
  useEffect(() => {
    getDaysSinceInstallation().then(setDaysSinceInstallation);
  }, []);

  // Generate proactive nudge on mount and periodically
  useEffect(() => {
    const generateNudge = async () => {
      const nudge = await generateProactiveNudge(metrics);
      if (nudge) {
        setNudgeMessage(nudge);
        // Auto-dismiss after 10 seconds
        setTimeout(() => setNudgeMessage(null), 10000);
      }
    };

    generateNudge();
    const interval = setInterval(generateNudge, 30 * 60 * 1000); // Every 30 minutes
    return () => clearInterval(interval);
  }, [metrics]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatMessages.length > 0) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [chatMessages]);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isChatting) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setInputText('');
    setIsChatting(true);

    try {
      const response = await chatWithPet(
        userMessage.content,
        metrics,
        daysSinceInstallation,
        chatMessages
      );

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };

      setChatMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error chatting with pet:', error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'Oops! Something went wrong. Let\'s try again! 💚',
        timestamp: new Date(),
      };
      setChatMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsChatting(false);
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <ThemedView style={styles.container}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Header with days counter */}
        <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
          <ThemedText style={styles.headerTitle}>Crystal 💎</ThemedText>
          <ThemedText style={styles.headerSubtitle}>
            Day {daysSinceInstallation + 1} of your journey together
          </ThemedText>
        </Animated.View>

        {/* Pet Character */}
        <Animated.View entering={FadeInUp.duration(800).delay(200)} style={styles.petContainer}>
          <View style={styles.petWrapper}>
            <PetCharacter size={180} />
          </View>
        </Animated.View>

        {/* Nudge Message */}
        {nudgeMessage && (
          <Animated.View entering={FadeInDown.duration(400)} style={styles.nudgeContainer}>
            <Card variant="elevated" style={styles.nudgeBubble}>
              <IconSymbol name="sparkles" size={20} color="#FF6B6B" />
              <ThemedText style={styles.nudgeText}>{nudgeMessage}</ThemedText>
              <TouchableOpacity
                onPress={() => setNudgeMessage(null)}
                style={styles.nudgeClose}
                activeOpacity={0.7}
              >
                <IconSymbol name="xmark.circle.fill" size={20} color="#999" />
              </TouchableOpacity>
            </Card>
          </Animated.View>
        )}

        {/* Current Status Message */}
        <Animated.View entering={FadeInUp.duration(600).delay(400)} style={styles.statusContainer}>
          <Card variant="elevated" style={styles.statusBubble}>
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="#FF6B6B" />
                <ThemedText style={styles.statusText}>Crystal is thinking...</ThemedText>
              </View>
            ) : (
              <ThemedText style={styles.statusText}>{message}</ThemedText>
            )}
          </Card>
        </Animated.View>

        {/* Chat Messages */}
        {chatMessages.length > 0 && (
          <ScrollView
            ref={scrollViewRef}
            style={styles.chatContainer}
            contentContainerStyle={styles.chatContent}
            showsVerticalScrollIndicator={false}
          >
            {chatMessages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.messageRow,
                  msg.role === 'user' ? styles.userMessageRow : styles.assistantMessageRow,
                ]}
              >
                <View
                  style={[
                    styles.messageBubble,
                    msg.role === 'user' ? styles.userBubble : styles.assistantBubble,
                  ]}
                >
                  <ThemedText
                    style={[
                      styles.messageText,
                      msg.role === 'user' ? styles.userMessageText : styles.assistantMessageText,
                    ]}
                  >
                    {msg.content}
                  </ThemedText>
                  <ThemedText style={styles.messageTime}>{formatTime(msg.timestamp)}</ThemedText>
                </View>
              </View>
            ))}
            {isChatting && (
              <View style={[styles.messageRow, styles.assistantMessageRow]}>
                <View style={[styles.messageBubble, styles.assistantBubble]}>
                  <View style={styles.typingIndicator}>
                    <ActivityIndicator size="small" color="#666" />
                    <ThemedText style={styles.typingText}>Crystal is typing...</ThemedText>
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        )}

        {/* Chat Input */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <Input
              placeholder="Ask Crystal anything..."
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={handleSendMessage}
              multiline
              maxLength={500}
              containerStyle={styles.inputContainerStyle}
              style={styles.input}
            />
            <TouchableOpacity
              style={[styles.sendButton, (!inputText.trim() || isChatting) && styles.sendButtonDisabled]}
              onPress={handleSendMessage}
              disabled={!inputText.trim() || isChatting}
              activeOpacity={0.8}
            >
              {isChatting ? (
                <ActivityIndicator size="small" color="#FFF" />
              ) : (
                <IconSymbol name="paperplane.fill" size={24} color="#FFF" />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    paddingTop: 20,
    paddingHorizontal: 24,
    paddingBottom: 16,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 40,
    fontWeight: '800',
    color: '#FF6B6B',
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500',
  },
  petContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    minHeight: 200,
  },
  petWrapper: {
    backgroundColor: 'rgba(255, 107, 107, 0.05)',
    borderRadius: 120,
    padding: 24,
  },
  nudgeContainer: {
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  nudgeBubble: {
    backgroundColor: '#FFF3E0',
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FFB74D',
  },
  nudgeText: {
    flex: 1,
    fontSize: 14,
    color: '#E65100',
    fontWeight: '500',
  },
  nudgeClose: {
    padding: 4,
  },
  statusContainer: {
    paddingHorizontal: 24,
    marginBottom: 20,
    alignItems: 'center',
  },
  statusBubble: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    maxWidth: '90%',
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  statusText: {
    fontSize: 16,
    lineHeight: 22,
    textAlign: 'center',
    color: '#2C3E50',
    fontWeight: '500',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  chatContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  chatContent: {
    paddingVertical: 16,
    paddingBottom: 20,
  },
  messageRow: {
    marginBottom: 12,
  },
  userMessageRow: {
    alignItems: 'flex-end',
  },
  assistantMessageRow: {
    alignItems: 'flex-start',
  },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: 18,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  userBubble: {
    backgroundColor: '#FF6B6B',
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    backgroundColor: '#F8F9FA',
    borderWidth: 2,
    borderColor: '#E9ECEF',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
    marginBottom: 4,
  },
  userMessageText: {
    color: '#FFF',
  },
  assistantMessageText: {
    color: '#2C3E50',
  },
  messageTime: {
    fontSize: 11,
    opacity: 0.6,
    marginTop: 2,
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typingText: {
    fontSize: 13,
    color: '#999',
    fontStyle: 'italic',
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12,
    backgroundColor: '#FFF',
    borderTopWidth: 1,
    borderTopColor: '#E9ECEF',
  },
  inputWrapper: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-end',
  },
  inputContainerStyle: {
    flex: 1,
    marginBottom: 0,
  },
  input: {
    maxHeight: 100,
  },
  sendButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FF6B6B',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF6B6B',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#FF5252',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});

