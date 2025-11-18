import { generatePetMessage, generateProactiveNudge, HealthMetrics } from '@/services/pet-ai';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface PetAIContextType {
  message: string;
  isLoading: boolean;
  metrics: Partial<HealthMetrics>;
  updateMetrics: (metrics: Partial<HealthMetrics>) => void;
  updateActivity: (activity: string) => void;
  refreshMessage: () => Promise<void>;
  lastUpdate: Date | null;
}

const PetAIContext = createContext<PetAIContextType | undefined>(undefined);

export function usePetAI() {
  const context = useContext(PetAIContext);
  if (!context) {
    throw new Error('usePetAI must be used within PetAIProvider');
  }
  return context;
}

interface PetAIProviderProps {
  children: React.ReactNode;
}

export function PetAIProvider({ children }: PetAIProviderProps) {
  const [message, setMessage] = useState<string>('Hi there! I\'m here to help you on your diabetes journey! 💚');
  const [isLoading, setIsLoading] = useState(false);
  const [metrics, setMetrics] = useState<Partial<HealthMetrics>>({});
  const [recentActivity, setRecentActivity] = useState<string | undefined>();
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null);

  const refreshMessage = useCallback(async () => {
    setIsLoading(true);
    try {
      const newMessage = await generatePetMessage(metrics, recentActivity);
      setMessage(newMessage);
      setLastUpdate(new Date());
    } catch (error) {
      console.error('Error refreshing pet message:', error);
    } finally {
      setIsLoading(false);
    }
  }, [metrics, recentActivity]);

  const updateMetrics = useCallback((newMetrics: Partial<HealthMetrics>) => {
    setMetrics((prev) => ({ ...prev, ...newMetrics }));
  }, []);

  const updateActivity = useCallback((activity: string) => {
    setRecentActivity(activity);
  }, []);

  // Initial message generation
  useEffect(() => {
    refreshMessage();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh message when metrics change significantly
  useEffect(() => {
    if (Object.keys(metrics).length > 0) {
      const timer = setTimeout(() => {
        refreshMessage();
      }, 1000); // Debounce to avoid too many API calls
      return () => clearTimeout(timer);
    }
  }, [metrics.glucose, metrics.glucoseStatus, refreshMessage]);

  // Periodic proactive nudges (every 2 hours)
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const nudge = await generateProactiveNudge(metrics);
        if (nudge) {
          setMessage(nudge);
          setLastUpdate(new Date());
        }
      } catch (error) {
        console.error('Error generating proactive nudge:', error);
      }
    }, 2 * 60 * 60 * 1000); // Every 2 hours

    return () => clearInterval(interval);
  }, [metrics]);

  // Check for time-based reminders every 30 minutes
  useEffect(() => {
    const interval = setInterval(async () => {
      const currentTime = new Date();
      const hour = currentTime.getHours();
      const minute = currentTime.getMinutes();

      // Check if it's a "reminder time" (e.g., meal times)
      const isMealTime = 
        (hour === 8 && minute === 0) || // Breakfast
        (hour === 12 && minute === 30) || // Lunch
        (hour === 18 && minute === 0); // Dinner

      if (isMealTime) {
        try {
          const nudge = await generateProactiveNudge(metrics);
          if (nudge) {
            setMessage(nudge);
            setLastUpdate(new Date());
          }
        } catch (error) {
          console.error('Error generating time-based nudge:', error);
        }
      }
    }, 30 * 60 * 1000); // Check every 30 minutes

    return () => clearInterval(interval);
  }, [metrics]);

  const value: PetAIContextType = {
    message,
    isLoading,
    metrics,
    updateMetrics,
    updateActivity,
    refreshMessage,
    lastUpdate,
  };

  return (
    <PetAIContext.Provider value={value}>
      {children}
    </PetAIContext.Provider>
  );
}

