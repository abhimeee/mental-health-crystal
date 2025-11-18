import Anthropic from '@anthropic-ai/sdk';

export interface HealthMetrics {
  glucose: number;
  glucoseStatus: 'low' | 'normal' | 'high';
  timeInRange: number;
  basalInsulin: number;
  bolusInsulin: number;
  carbs: number;
  steps: number;
  exercise: number;
  sleep: number;
  hydration: number;
  lastMealTime?: Date;
  lastInsulinTime?: Date;
  lastGlucoseCheck?: Date;
}

interface PetAIContext {
  currentTime: Date;
  metrics: Partial<HealthMetrics>;
  timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  recentActivity?: string;
}

// Test mode flag - set to true to use dummy messages instead of API calls
const USE_TEST_MODE = process.env.EXPO_PUBLIC_USE_TEST_MODE === 'true' || false;

// Initialize Anthropic client (API key should be set via environment variable)
const getAnthropicClient = () => {
  if (USE_TEST_MODE) {
    console.log('🧪 Test mode enabled - using dummy messages');
    return null;
  }
  const apiKey = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY || '';
  if (!apiKey) {
    console.warn('Anthropic API key not found. Using fallback messages. Set EXPO_PUBLIC_ANTHROPIC_API_KEY to use AI.');
    return null;
  }
  return new Anthropic({ apiKey });
};

// Get time of day based on current hour
function getTimeOfDay(date: Date): 'morning' | 'afternoon' | 'evening' | 'night' {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

// Get time-based reminders based on time of day
function getTimeBasedReminders(timeOfDay: string, metrics: Partial<HealthMetrics>): string[] {
  const reminders: string[] = [];
  const now = new Date();
  const hour = now.getHours();
  const minute = now.getMinutes();

  // Morning reminders (6-9 AM)
  if (hour >= 6 && hour < 9) {
    reminders.push('Breakfast time! Remember to check your glucose before eating.');
    reminders.push('Don\'t forget to take your morning insulin if needed.');
    if (metrics.glucose && metrics.glucose < 100) {
      reminders.push('Your glucose is a bit low. Make sure to have breakfast soon!');
    }
  }

  // Mid-morning (9-11 AM)
  if (hour >= 9 && hour < 11) {
    reminders.push('How are you feeling? Check your glucose if you haven\'t recently.');
    if (metrics.exercise && metrics.exercise < 15) {
      reminders.push('A little morning movement can help keep your glucose steady!');
    }
  }

  // Lunch time (11 AM - 2 PM)
  if (hour >= 11 && hour < 14) {
    reminders.push('Lunch time! Remember to check glucose and take insulin if needed.');
    reminders.push('Count your carbs before eating to calculate the right insulin dose.');
  }

  // Afternoon (2-5 PM)
  if (hour >= 14 && hour < 17) {
    reminders.push('Afternoon check-in! How are your numbers looking?');
    if (metrics.glucose && metrics.glucose > 140) {
      reminders.push('Your glucose is a bit elevated. A short walk might help!');
    }
    if (metrics.hydration && metrics.hydration < 1.5) {
      reminders.push('Don\'t forget to drink water! Staying hydrated is important.');
    }
  }

  // Dinner time (5-8 PM)
  if (hour >= 17 && hour < 20) {
    reminders.push('Dinner time! Check your glucose and prepare your insulin.');
    reminders.push('Remember to log your carbs for dinner.');
  }

  // Evening (8-10 PM)
  if (hour >= 20 && hour < 22) {
    reminders.push('Evening check-in! How did your day go?');
    reminders.push('Time to check your glucose before bed.');
    if (metrics.glucose && metrics.glucose < 100) {
      reminders.push('Your glucose is on the lower side. Have a small snack before bed.');
    }
  }

  // Night (10 PM - 5 AM)
  if (hour >= 22 || hour < 5) {
    if (metrics.glucose && metrics.glucose < 100) {
      reminders.push('Important: Your glucose is low. Have a snack immediately!');
    } else if (metrics.glucose && metrics.glucose > 180) {
      reminders.push('Your glucose is high. Consider taking corrective insulin if prescribed.');
    }
  }

  return reminders;
}

// Generate context string for the LLM
function generateContextString(context: PetAIContext): string {
  const { currentTime, metrics, timeOfDay, recentActivity } = context;
  const hour = currentTime.getHours();
  const minute = currentTime.getMinutes();
  const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;

  let contextStr = `You are a friendly, supportive, and caring pet companion for a child with Type 1 Diabetes. 
Your role is to be an encouraging friend who helps them manage their diabetes with positivity and understanding.

Current situation:
- Time: ${timeString} (${timeOfDay})
- Current glucose: ${metrics.glucose || 'not available'} mg/dL (${metrics.glucoseStatus || 'unknown'})
`;

  if (metrics.timeInRange) {
    contextStr += `- Time in range (last 24h): ${metrics.timeInRange}%\n`;
  }
  if (metrics.basalInsulin) {
    contextStr += `- Basal insulin today: ${metrics.basalInsulin} units\n`;
  }
  if (metrics.bolusInsulin) {
    contextStr += `- Bolus insulin today: ${metrics.bolusInsulin} units\n`;
  }
  if (metrics.carbs) {
    contextStr += `- Carbs consumed today: ${metrics.carbs}g\n`;
  }
  if (metrics.steps) {
    contextStr += `- Steps today: ${metrics.steps}\n`;
  }
  if (metrics.exercise) {
    contextStr += `- Exercise today: ${metrics.exercise} minutes\n`;
  }
  if (metrics.sleep) {
    contextStr += `- Sleep last night: ${metrics.sleep} hours\n`;
  }
  if (metrics.hydration) {
    contextStr += `- Water intake today: ${metrics.hydration}L\n`;
  }

  if (recentActivity) {
    contextStr += `- Recent activity: ${recentActivity}\n`;
  }

  contextStr += `\nGuidelines:
- Be warm, friendly, and age-appropriate (speaking to a child)
- Use encouraging and positive language
- Provide helpful reminders and nudges based on the time of day
- Show empathy and understanding about diabetes management
- Celebrate small wins and progress
- Keep messages concise (1-2 sentences max)
- Use emojis naturally to make it fun
- Be supportive but not preachy

Based on the time of day and current metrics, provide a helpful, caring message.`;

  return contextStr;
}

export async function generatePetMessage(
  metrics: Partial<HealthMetrics>,
  recentActivity?: string
): Promise<string> {
  // Always use fallback in test mode or if API is not available
  const client = getAnthropicClient();
  if (!client) {
    // Use enhanced fallback messages
    return generateFallbackMessage(metrics, recentActivity);
  }

  const currentTime = new Date();
  const timeOfDay = getTimeOfDay(currentTime);
  const reminders = getTimeBasedReminders(timeOfDay, metrics);

  const context: PetAIContext = {
    currentTime,
    metrics,
    timeOfDay,
    recentActivity,
  };

  const systemPrompt = generateContextString(context);
  const reminderContext = reminders.length > 0 
    ? `\n\nTime-based reminders to consider: ${reminders.join('; ')}`
    : '';

  try {
    const message = await client.messages.create({
      model: 'claude-3-5-haiku-20241022', // Using Claude Haiku for cost efficiency
      max_tokens: 100,
      temperature: 0.8, // Slightly creative but still focused
      system: systemPrompt + reminderContext,
      messages: [
        {
          role: 'user',
          content: 'Generate a short, friendly message for the child right now, maximum 15 words. Be encouraging and contextually relevant.',
        },
      ],
    });

    const content = message.content[0];
    if (content.type === 'text') {
      return content.text.trim() || generateFallbackMessage(metrics, recentActivity);
    }
    return generateFallbackMessage(metrics, recentActivity);
  } catch (error) {
    console.error('Error generating pet message:', error);
    return generateFallbackMessage(metrics, recentActivity);
  }
}

// Enhanced fallback message generator with varied, contextual messages
function generateFallbackMessage(
  metrics: Partial<HealthMetrics>,
  recentActivity?: string
): string {
  const currentTime = new Date();
  const hour = currentTime.getHours();
  const minute = currentTime.getMinutes();
  const timeOfDay = getTimeOfDay(currentTime);

  // Priority: Low glucose alerts
  if (metrics.glucose && metrics.glucose < 70) {
    const lowMessages = [
      'Hey! ⚠️ Your glucose is low - let\'s get you a snack right away! 🍎',
      'I notice you\'re running low! Have a quick snack to boost those numbers! 💪',
      'Your numbers are low - time for a glucose boost! A small snack would help! 🥨',
      'Let\'s bring those numbers up! A quick snack will help you feel better! 🍌',
    ];
    return lowMessages[Math.floor(Math.random() * lowMessages.length)];
  }

  // Priority: High glucose alerts
  if (metrics.glucose && metrics.glucose > 200) {
    const highMessages = [
      'Your glucose is high. Let\'s take a walk together to help bring it down! 🚶',
      'I see your numbers are elevated. Water and movement can help! 💧',
      'Your glucose is up. Remember, small steps help! Let\'s work on it together! 🌟',
      'Your numbers are high. Check if you need corrective insulin! 💪',
    ];
    return highMessages[Math.floor(Math.random() * highMessages.length)];
  }

  // Morning messages (5 AM - 12 PM)
  if (timeOfDay === 'morning') {
    if (hour >= 6 && hour < 9) {
      const breakfastMessages = [
        'Good morning! 🌅 Breakfast time! Don\'t forget to check your glucose first!',
        'Morning! ☀️ Time for breakfast - check your glucose and take your insulin!',
        'Good morning, sunshine! 🌅 Ready for breakfast? Check those numbers first!',
        'Rise and shine! 🌅 Breakfast is coming - let\'s check your glucose!',
      ];
      return breakfastMessages[Math.floor(Math.random() * breakfastMessages.length)];
    }

    if (hour >= 9 && hour < 12) {
      if (metrics.glucose) {
        if (metrics.glucose >= 70 && metrics.glucose <= 140) {
          const goodMessages = [
            'Great morning! 🌟 Your glucose looks perfect! Keep it up!',
            'Awesome numbers this morning! 💚 You\'re doing amazing!',
            'Perfect glucose reading! ⭐ You\'re taking great care of yourself!',
            'Your morning numbers are looking great! 🌈 Keep it up!',
          ];
          return goodMessages[Math.floor(Math.random() * goodMessages.length)];
        } else if (metrics.glucose > 140) {
          return 'Your glucose is a bit elevated. A little movement might help! 💪';
        }
      }
      return 'Morning check-in! 💚 How are you feeling today?';
    }
  }

  // Afternoon messages (12 PM - 5 PM)
  if (timeOfDay === 'afternoon') {
    if (hour >= 11 && hour < 14) {
      const lunchMessages = [
        'Lunch time! 🍽️ Remember to check your glucose and count your carbs!',
        'Time for lunch! 🥗 Don\'t forget to check glucose and take insulin!',
        'Lunch break! 🍱 Check your numbers and calculate your insulin dose!',
        'Lunch time! 🍽️ Let\'s check your glucose and prepare your insulin!',
      ];
      return lunchMessages[Math.floor(Math.random() * lunchMessages.length)];
    }

    if (hour >= 14 && hour < 17) {
      if (metrics.glucose && metrics.glucose > 140) {
        return 'Afternoon check-in! 💚 Your glucose is a bit high. A short walk might help! 🚶';
      }
      if (metrics.hydration && metrics.hydration < 1.5) {
        return 'Don\'t forget to drink water! 💧 Staying hydrated is super important!';
      }
      if (metrics.exercise && metrics.exercise < 15) {
        return 'How about a little afternoon movement? 🏃 It helps keep glucose steady!';
      }
      const afternoonMessages = [
        'How\'s your afternoon going? 💚 Keep up the great work!',
        'Afternoon check-in! 💚 You\'re doing awesome!',
        'Hope you\'re having a good afternoon! 🌟',
        'Afternoon vibes! 💚 You\'re doing great!',
      ];
      return afternoonMessages[Math.floor(Math.random() * afternoonMessages.length)];
    }
  }

  // Evening messages (5 PM - 10 PM)
  if (timeOfDay === 'evening') {
    if (hour >= 17 && hour < 20) {
      const dinnerMessages = [
        'Dinner time! 🍽️ Don\'t forget to check glucose and take insulin!',
        'Time for dinner! 🥘 Check your numbers and prepare your insulin!',
        'Dinner\'s coming! 🍲 Remember to check glucose and count carbs!',
        'Evening meal time! 🍽️ Check glucose and log your carbs!',
      ];
      return dinnerMessages[Math.floor(Math.random() * dinnerMessages.length)];
    }

    if (hour >= 20 && hour < 22) {
      if (metrics.glucose) {
        if (metrics.glucose < 100) {
          return 'Evening check! 🌙 Your glucose is a bit low. Have a snack before bed! 🍎';
        } else if (metrics.glucose >= 70 && metrics.glucose <= 180) {
          const goodEveningMessages = [
            'Great job today! 🌙 Your glucose looks good before bed!',
            'Excellent work today! ⭐ Your numbers are looking great!',
            'You did amazing today! 💚 Your glucose is in a good range!',
            'Fantastic! 🌟 You\'re taking great care of yourself!',
          ];
          return goodEveningMessages[Math.floor(Math.random() * goodEveningMessages.length)];
        }
      }
      const eveningMessages = [
        'Great job today! 🌙 Don\'t forget your evening glucose check!',
        'Evening check-in! 🌙 How did your day go?',
        'Time for your evening glucose check! 🌙',
        'End of day check! 🌙 You did great today!',
      ];
      return eveningMessages[Math.floor(Math.random() * eveningMessages.length)];
    }
  }

  // Night messages (10 PM - 5 AM)
  if (timeOfDay === 'night') {
    if (metrics.glucose && metrics.glucose >= 70 && metrics.glucose <= 180) {
      return 'Sleep well! 💤 Your glucose looks good! Sweet dreams!';
    }
    return 'Good night! 💤 Remember to check your glucose if you wake up!';
  }

  // Default messages based on metrics
  if (metrics.glucose) {
    if (metrics.glucose >= 70 && metrics.glucose <= 100) {
      const perfectMessages = [
        'Perfect! Your glucose is looking great! Keep it up! 🌟',
        'Awesome! You\'re in the sweet spot! 💚',
        'Excellent glucose reading! ⭐ You\'re doing amazing!',
        'Your numbers are perfect! 🎯 Keep up the great work!',
      ];
      return perfectMessages[Math.floor(Math.random() * perfectMessages.length)];
    } else if (metrics.glucose > 100 && metrics.glucose <= 140) {
      const goodMessages = [
        'Great numbers! You\'re staying on track! 🎯',
        'Your glucose looks good! Keep up the fantastic work! 💪',
        'Nice! Your numbers are in a healthy range! 🌈',
        'You\'re doing great! I love seeing those steady numbers! 💚',
      ];
      return goodMessages[Math.floor(Math.random() * goodMessages.length)];
    } else if (metrics.glucose > 140 && metrics.glucose <= 180) {
      const elevatedMessages = [
        'Your glucose is a bit elevated, but still manageable! 💪',
        'You\'re doing okay! A little movement could help! 🌟',
        'Not bad! Let\'s keep working on staying in range! 🎯',
        'You\'re close to the target! Keep up the good work! ⭐',
      ];
      return elevatedMessages[Math.floor(Math.random() * elevatedMessages.length)];
    }
  }

  // Generic encouraging messages
  const genericMessages = [
    'Hi there! 💚 I\'m here to help you on your diabetes journey!',
    'You\'ve got this! 💪 I believe in you!',
    'Keep up the amazing work! 🌟',
    'You\'re doing great! 💚',
    'I\'m proud of you! ⭐',
  ];
  return genericMessages[Math.floor(Math.random() * genericMessages.length)];
}

// Generate proactive nudge based on time and context
export async function generateProactiveNudge(
  metrics: Partial<HealthMetrics>
): Promise<string | null> {
  const currentTime = new Date();
  const hour = currentTime.getHours();
  const minute = currentTime.getMinutes();
  const timeOfDay = getTimeOfDay(currentTime);

  // Check if it's time for a nudge based on schedule
  const reminders = getTimeBasedReminders(timeOfDay, metrics);
  
  if (reminders.length === 0) {
    return null;
  }

  // Use the first reminder or generate an AI message
  const client = getAnthropicClient();
  if (client) {
    try {
      const context: PetAIContext = {
        currentTime,
        metrics,
        timeOfDay,
      };

      const systemPrompt = generateContextString(context);
      const message = await client.messages.create({
        model: 'claude-3-5-haiku-20241022', // Using Claude Haiku for cost efficiency
        max_tokens: 80,
        temperature: 0.7,
        system: systemPrompt + `\n\nIt's time for a reminder: ${reminders[0]}. Generate a friendly, encouraging message about this.`,
        messages: [
          {
            role: 'user',
            content: 'Generate a short, friendly reminder message.',
          },
        ],
      });

      const content = message.content[0];
      if (content.type === 'text') {
        return content.text.trim() || reminders[0];
      }
      return reminders[0];
    } catch (error) {
      console.error('Error generating proactive nudge:', error);
      // Use fallback message based on the reminder
      return generateFallbackMessage(metrics);
    }
  }

  // Use enhanced fallback message for reminders
  return generateFallbackMessage(metrics);
}

// Interface for meal evaluation
export interface MealPlan {
  foodName: string;
  carbs: number;
  plannedTime?: Date; // If undefined, it's a past meal
}

export interface MealEvaluation {
  canEat: boolean;
  message: string;
  recommendation?: string;
  warning?: string;
}

// Evaluate if a user can have a planned meal based on current metrics
export async function evaluateMealPlan(
  meal: MealPlan,
  metrics: Partial<HealthMetrics> = {}
): Promise<MealEvaluation> {
  const client = getAnthropicClient();
  const currentTime = new Date();
  const timeOfDay = getTimeOfDay(currentTime);
  
  // Ensure metrics is always an object
  const safeMetrics = metrics || {};
  
  // Calculate time until meal if planned
  let timeUntilMeal: string | undefined;
  if (meal.plannedTime) {
    const diffMs = meal.plannedTime.getTime() - currentTime.getTime();
    const diffMins = Math.round(diffMs / (1000 * 60));
    if (diffMins > 0) {
      const hours = Math.floor(diffMins / 60);
      const mins = diffMins % 60;
      timeUntilMeal = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
    }
  }

  const context: PetAIContext = {
    currentTime,
    metrics: safeMetrics,
    timeOfDay,
    recentActivity: `Planning to eat ${meal.foodName} with ${meal.carbs}g carbs${meal.plannedTime ? ` at ${meal.plannedTime.toLocaleTimeString()}` : ''}`,
  };

  const systemPrompt = `You are a friendly, supportive, and caring pet companion for a child with Type 1 Diabetes. 
Your role is to help them make informed decisions about meals based on their current health status.

Current situation:
- Time: ${currentTime.toLocaleTimeString()} (${timeOfDay})
- Current glucose: ${safeMetrics.glucose || 'not available'} mg/dL (${safeMetrics.glucoseStatus || 'unknown'})
- Planned meal: ${meal.foodName} (${meal.carbs}g carbs)
${meal.plannedTime ? `- Time until meal: ${timeUntilMeal}` : '- This is a past meal being logged'}
${safeMetrics.lastMealTime ? `- Last meal: ${safeMetrics.lastMealTime.toLocaleTimeString()}` : ''}
${safeMetrics.lastInsulinTime ? `- Last insulin: ${safeMetrics.lastInsulinTime.toLocaleTimeString()}` : ''}
${safeMetrics.bolusInsulin ? `- Bolus insulin today: ${safeMetrics.bolusInsulin} units` : ''}
${safeMetrics.carbs ? `- Carbs consumed today: ${safeMetrics.carbs}g` : ''}

Guidelines:
- Be warm, friendly, and age-appropriate (speaking to a child)
- Use encouraging and positive language
- Evaluate if it's safe/advisable to eat the planned meal based on:
  * Current glucose levels (low <70, normal 70-180, high >180)
  * Time since last meal
  * Time since last insulin
  * Time of day
  * Planned meal timing
- Provide clear yes/no answer with reasoning
- If glucose is very low (<70), strongly recommend eating immediately
- If glucose is very high (>250), recommend waiting or taking corrective insulin first
- If meal is planned for soon, consider if insulin needs to be taken
- Keep response concise (2-3 sentences max)
- Use emojis naturally
- Be supportive but prioritize safety

Respond with a JSON object containing:
{
  "canEat": boolean (true if safe/advisable, false if should wait/avoid),
  "message": string (friendly explanation of the decision),
  "recommendation": string (optional, specific advice like "take insulin 15 min before"),
  "warning": string (optional, only if there's a safety concern)
}`;

  if (!client) {
    // Fallback evaluation
    return generateFallbackMealEvaluation(meal, safeMetrics, timeUntilMeal);
  }

  try {
    const response = await client.messages.create({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: 200,
      temperature: 0.7,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: 'Evaluate this meal plan and provide your response as JSON.',
        },
      ],
    });

    const content = response.content[0];
    if (content.type === 'text') {
      try {
        // Try to parse JSON from response
        const jsonMatch = content.text.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          const evaluation = JSON.parse(jsonMatch[0]) as MealEvaluation;
          return evaluation;
        }
      } catch (e) {
        console.error('Error parsing meal evaluation JSON:', e);
      }
      // If JSON parsing fails, use text response as message
      return {
        canEat: true,
        message: content.text.trim(),
      };
    }
    return generateFallbackMealEvaluation(meal, safeMetrics, timeUntilMeal);
  } catch (error) {
    console.error('Error evaluating meal plan:', error);
    return generateFallbackMealEvaluation(meal, safeMetrics, timeUntilMeal);
  }
}

// Fallback meal evaluation when AI is not available
function generateFallbackMealEvaluation(
  meal: MealPlan,
  metrics: Partial<HealthMetrics> = {},
  timeUntilMeal?: string
): MealEvaluation {
  const safeMetrics = metrics || {};
  const glucose = safeMetrics.glucose;
  const glucoseStatus = safeMetrics.glucoseStatus;

  // Very low glucose - urgent need to eat
  if (glucose && glucose < 70) {
    return {
      canEat: true,
      message: 'Your glucose is low! 🚨 You should eat this meal right away to bring it up!',
      recommendation: 'Consider having a small snack immediately, then your planned meal.',
      warning: 'Low glucose requires immediate attention.',
    };
  }

  // Very high glucose - should wait
  if (glucose && glucose > 250) {
    return {
      canEat: false,
      message: 'Your glucose is quite high right now. 🌡️ It might be better to wait a bit before eating.',
      recommendation: 'Wait 30-60 minutes, or take corrective insulin if prescribed, then check your glucose again.',
      warning: 'High glucose levels should be addressed before eating.',
    };
  }

  // High glucose - proceed with caution
  if (glucose && glucose > 180) {
    return {
      canEat: true,
      message: 'Your glucose is a bit elevated. 📊 You can eat, but consider taking insulin before your meal.',
      recommendation: 'Take your bolus insulin 15 minutes before eating if you haven\'t already.',
    };
  }

  // Normal glucose - good to go
  if (glucose && glucose >= 70 && glucose <= 180) {
    if (meal.plannedTime && timeUntilMeal) {
      return {
        canEat: true,
        message: `Great! Your glucose looks good! 🎉 You can have ${meal.foodName} in ${timeUntilMeal}.`,
        recommendation: `Remember to take your insulin about 15 minutes before eating (${meal.carbs}g carbs).`,
      };
    }
    return {
      canEat: true,
      message: `Perfect! 🎯 Your glucose is in a good range. You can enjoy ${meal.foodName}!`,
      recommendation: `Don't forget to take insulin for ${meal.carbs}g of carbs.`,
    };
  }

  // No glucose data
  return {
    canEat: true,
    message: `You're planning to have ${meal.foodName}! 🍽️ Make sure to check your glucose before eating.`,
    recommendation: `Take your insulin for ${meal.carbs}g of carbs before eating.`,
  };
}

// Chat message interface
export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

// Handle chat conversations with the pet
export async function chatWithPet(
  userMessage: string,
  metrics: Partial<HealthMetrics> = {},
  daysSinceInstallation: number = 0,
  conversationHistory: ChatMessage[] = []
): Promise<string> {
  const client = getAnthropicClient();
  const currentTime = new Date();
  const timeOfDay = getTimeOfDay(currentTime);

  const context: PetAIContext = {
    currentTime,
    metrics,
    timeOfDay,
  };

  // Build conversation context
  const recentMessages = conversationHistory.slice(-10).map(msg => 
    `${msg.role === 'user' ? 'User' : 'Pet'}: ${msg.content}`
  ).join('\n');

  const systemPrompt = `You are a friendly, supportive, and caring pet companion for a child with Type 1 Diabetes. 
Your name is Crystal, and you've been helping this child for ${daysSinceInstallation} day${daysSinceInstallation !== 1 ? 's' : ''}.

Current situation:
- Time: ${currentTime.toLocaleTimeString()} (${timeOfDay})
- Current glucose: ${metrics.glucose || 'not available'} mg/dL (${metrics.glucoseStatus || 'unknown'})
${metrics.timeInRange ? `- Time in range (last 24h): ${metrics.timeInRange}%` : ''}
${metrics.carbs ? `- Carbs consumed today: ${metrics.carbs}g` : ''}
${metrics.bolusInsulin ? `- Bolus insulin today: ${metrics.bolusInsulin} units` : ''}
${metrics.steps ? `- Steps today: ${metrics.steps}` : ''}
${metrics.exercise ? `- Exercise today: ${metrics.exercise} minutes` : ''}

Guidelines:
- Be warm, friendly, and age-appropriate (speaking to a child)
- Use encouraging and positive language
- Answer questions about:
  * Diabetes management (glucose, insulin, carbs, meals)
  * Health metrics and what they mean
  * Food choices and meal planning
  * Lifestyle tips for managing diabetes
  * General support and encouragement
- Keep responses conversational and helpful (2-4 sentences typically)
- Use emojis naturally to make it fun
- If you don't know something medical, suggest talking to their doctor
- Be supportive and celebrate their efforts
- Reference the conversation history when relevant

${recentMessages ? `Recent conversation:\n${recentMessages}\n\n` : ''}
Respond to the user's message in a friendly, helpful way.`;

  if (!client) {
    // Fallback chat response
    return generateFallbackChatResponse(userMessage, metrics, daysSinceInstallation);
  }

  try {
    // Build message history for Claude
    const messages: Array<{ role: 'user' | 'assistant'; content: string }> = [];
    
    // Add recent conversation history (last 5 messages)
    conversationHistory.slice(-5).forEach(msg => {
      if (msg.role === 'user') {
        messages.push({ role: 'user', content: msg.content });
      } else {
        messages.push({ role: 'assistant', content: msg.content });
      }
    });

    // Add current user message
    messages.push({ role: 'user', content: userMessage });

    const response = await client.messages.create({
      model: 'claude-3-5-haiku-20241022',
      max_tokens: 300,
      temperature: 0.8,
      system: systemPrompt,
      messages: messages,
    });

    const content = response.content[0];
    if (content.type === 'text') {
      return content.text.trim();
    }
    return generateFallbackChatResponse(userMessage, metrics, daysSinceInstallation);
  } catch (error) {
    console.error('Error chatting with pet:', error);
    return generateFallbackChatResponse(userMessage, metrics, daysSinceInstallation);
  }
}

// Fallback chat responses when AI is not available
function generateFallbackChatResponse(
  userMessage: string,
  metrics: Partial<HealthMetrics> = {},
  daysSinceInstallation: number
): string {
  const message = userMessage.toLowerCase();
  const glucose = metrics.glucose;

  // Questions about glucose
  if (message.includes('glucose') || message.includes('sugar') || message.includes('blood')) {
    if (glucose) {
      if (glucose < 70) {
        return 'Your glucose is low right now! 🚨 It\'s important to have a snack to bring it up. Low glucose can make you feel tired or shaky. 💪';
      } else if (glucose > 180) {
        return `Your glucose is ${glucose} mg/dL, which is a bit high. 📊 A little movement or water can help! Always follow your doctor's advice. 🌟`;
      } else {
        return `Your glucose is ${glucose} mg/dL - that's in a great range! 🎉 You're doing awesome! Keep up the fantastic work! ⭐`;
      }
    }
    return 'I can help you understand glucose! It\'s your blood sugar level. For most kids, it\'s best to keep it between 70-180 mg/dL. 💚';
  }

  // Questions about food/meals
  if (message.includes('food') || message.includes('meal') || message.includes('eat') || message.includes('carb')) {
    return 'Food is fuel for your body! 🍽️ When you eat carbs, your glucose goes up, so you need insulin to help your body use it. Always count your carbs before eating! 💪';
  }

  // Questions about insulin
  if (message.includes('insulin')) {
    return 'Insulin is like a key that helps glucose get into your cells for energy! 🔑 Your doctor helps you figure out how much you need. Always take it as prescribed! 🌟';
  }

  // Questions about diabetes
  if (message.includes('diabetes') || message.includes('type 1') || message.includes('why')) {
    return 'Type 1 diabetes means your body doesn\'t make insulin. But you\'re super brave and learning to manage it! 💚 You\'re doing amazing! 🌈';
  }

  // Exercise questions
  if (message.includes('exercise') || message.includes('workout') || message.includes('sport')) {
    return 'Exercise is awesome! 🏃 It can help keep your glucose in range. Just remember to check your glucose before and after, and maybe have a snack if you\'re being active! 💪';
  }

  // General encouragement
  if (message.includes('how') && message.includes('doing')) {
    return 'You\'re doing great! 💚 Every day you check your glucose and take care of yourself is a win! I\'m proud of you! 🌟';
  }

  // Default responses
  const defaultResponses = [
    'That\'s a great question! 💭 I\'m here to help you learn about diabetes. What would you like to know more about? 🌟',
    'I love chatting with you! 💚 What else would you like to talk about?',
    'You\'re doing amazing! ⭐ What questions do you have about your diabetes journey?',
    'I\'m here to help! 💪 What would you like to know?',
  ];

  return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
}

