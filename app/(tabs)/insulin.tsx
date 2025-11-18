import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { IconSymbol } from '@/components/ui/icon-symbol';
import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Alert,
  Modal,
  TouchableOpacity,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

interface InsulinLog {
  id: string;
  insulinType: string;
  units: number;
  glucose: number;
  time: Date;
}

// Common insulin types
const INSULIN_TYPES = [
  'Rapid-acting (Humalog, Novolog)',
  'Short-acting (Regular)',
  'Intermediate-acting (NPH)',
  'Long-acting (Lantus, Levemir)',
  'Ultra-long-acting (Tresiba)',
  'Mixed (70/30, 75/25)',
];

// Generate mock insulin logs
const generateMockLogs = (): InsulinLog[] => {
  const now = new Date();
  const logs: InsulinLog[] = [];
  
  // Today's logs
  const today = new Date(now);
  today.setHours(8, 0, 0, 0);
  logs.push({
    id: '1',
    insulinType: 'Rapid-acting (Humalog, Novolog)',
    units: 8,
    glucose: 145,
    time: today,
  });

  today.setHours(12, 30, 0, 0);
  logs.push({
    id: '2',
    insulinType: 'Rapid-acting (Humalog, Novolog)',
    units: 6,
    glucose: 132,
    time: today,
  });

  today.setHours(19, 0, 0, 0);
  logs.push({
    id: '3',
    insulinType: 'Long-acting (Lantus, Levemir)',
    units: 20,
    glucose: 158,
    time: today,
  });

  // Yesterday's logs
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(7, 45, 0, 0);
  logs.push({
    id: '4',
    insulinType: 'Rapid-acting (Humalog, Novolog)',
    units: 7,
    glucose: 138,
    time: yesterday,
  });

  yesterday.setHours(13, 0, 0, 0);
  logs.push({
    id: '5',
    insulinType: 'Rapid-acting (Humalog, Novolog)',
    units: 5,
    glucose: 125,
    time: yesterday,
  });

  return logs.sort((a, b) => b.time.getTime() - a.time.getTime());
};

export default function InsulinScreen() {
  const [logs, setLogs] = useState<InsulinLog[]>(generateMockLogs());
  const [modalVisible, setModalVisible] = useState(false);
  const [insulinType, setInsulinType] = useState('');
  const [units, setUnits] = useState('');
  const [glucose, setGlucose] = useState('');
  const [showInsulinDropdown, setShowInsulinDropdown] = useState(false);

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

  const handleLogInsulin = () => {
    if (!insulinType.trim()) {
      Alert.alert('Error', 'Please select an insulin type');
      return;
    }

    const unitsNum = parseFloat(units);
    const glucoseNum = parseFloat(glucose);

    if (isNaN(unitsNum) || unitsNum <= 0) {
      Alert.alert('Error', 'Please enter a valid number of units');
      return;
    }

    if (isNaN(glucoseNum) || glucoseNum <= 0) {
      Alert.alert('Error', 'Please enter a valid glucose level');
      return;
    }

    const newLog: InsulinLog = {
      id: Date.now().toString(),
      insulinType,
      units: unitsNum,
      glucose: glucoseNum,
      time: new Date(),
    };

    setLogs([newLog, ...logs]);
    setInsulinType('');
    setUnits('');
    setGlucose('');
    setModalVisible(false);
    Alert.alert('Success', 'Insulin logged successfully!');
  };

  const totalUnitsToday = logs
    .filter(log => {
      const today = new Date();
      return log.time.toDateString() === today.toDateString();
    })
    .reduce((sum, log) => sum + log.units, 0);

  const getGlucoseStatus = (glucose: number): { status: string; color: string } => {
    if (glucose < 70) return { status: 'Low', color: '#FF9800' };
    if (glucose > 180) return { status: 'High', color: '#F44336' };
    return { status: 'Normal', color: '#4CAF50' };
  };

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with Summary */}
        <Animated.View entering={FadeInDown.duration(600)} style={styles.header}>
          <ThemedText style={styles.headerTitle}>Insulin Intake</ThemedText>
          <View style={styles.summaryCard}>
            <View style={styles.summaryItem}>
              <ThemedText style={styles.summaryLabel}>Units Today</ThemedText>
              <ThemedText style={styles.summaryValue}>{totalUnitsToday}</ThemedText>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryItem}>
              <ThemedText style={styles.summaryLabel}>Logs Today</ThemedText>
              <ThemedText style={styles.summaryValue}>
                {logs.filter(log => {
                  const today = new Date();
                  return log.time.toDateString() === today.toDateString();
                }).length}
              </ThemedText>
            </View>
          </View>
        </Animated.View>

        {/* Log New Insulin Button */}
        <Animated.View entering={FadeInUp.duration(600).delay(100)} style={styles.buttonContainer}>
          <Button
            title="Log Insulin Intake"
            onPress={() => setModalVisible(true)}
            fullWidth
            icon="add-circle"
            style={styles.logButton}
          />
        </Animated.View>

        {/* Insulin Logs List */}
        <Animated.View entering={FadeInUp.duration(600).delay(200)} style={styles.logsContainer}>
          {logs.map((log, index) => {
            const glucoseStatus = getGlucoseStatus(log.glucose);
            const isToday = log.time.toDateString() === new Date().toDateString();
            
            return (
              <Animated.View
                key={log.id}
                entering={FadeInUp.duration(400).delay(300 + index * 50)}
              >
                <Card variant="elevated" style={styles.logCard}>
                  <View style={styles.logContent}>
                    <View style={[styles.logIconContainer, { backgroundColor: '#FF6B6B15' }]}>
                      <IconSymbol
                        name="syringe"
                        size={24}
                        color="#FF6B6B"
                      />
                    </View>
                    <View style={styles.logInfo}>
                      <ThemedText style={styles.logType}>{log.insulinType}</ThemedText>
                      <View style={styles.logMeta}>
                        <ThemedText style={styles.logTime}>
                          {isToday ? formatTime(log.time) : formatDate(log.time)}
                        </ThemedText>
                        <View style={styles.logDot} />
                        <ThemedText style={[styles.logGlucose, { color: glucoseStatus.color }]}>
                          {log.glucose} mg/dL
                        </ThemedText>
                        <View style={[styles.glucoseBadge, { backgroundColor: `${glucoseStatus.color}15` }]}>
                          <ThemedText style={[styles.glucoseBadgeText, { color: glucoseStatus.color }]}>
                            {glucoseStatus.status}
                          </ThemedText>
                        </View>
                      </View>
                    </View>
                    <View style={styles.unitsContainer}>
                      <ThemedText style={styles.unitsValue}>{log.units}</ThemedText>
                      <ThemedText style={styles.unitsUnit}>units</ThemedText>
                    </View>
                  </View>
                </Card>
              </Animated.View>
            );
          })}
        </Animated.View>
      </ScrollView>

      {/* Log Insulin Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <Animated.View entering={FadeInUp.duration(400)} style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <ThemedText style={styles.modalTitle}>Log Insulin Intake</ThemedText>
              <TouchableOpacity
                onPress={() => {
                  setModalVisible(false);
                  setShowInsulinDropdown(false);
                }}
                style={styles.closeButton}
              >
                <IconSymbol name="xmark.circle.fill" size={28} color="#999" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Insulin Type */}
              <View style={styles.inputContainer}>
                <ThemedText style={styles.inputLabel}>Insulin Type</ThemedText>
                <TouchableOpacity
                  onPress={() => setShowInsulinDropdown(!showInsulinDropdown)}
                  style={styles.dropdownButton}
                >
                  <ThemedText style={[styles.dropdownText, !insulinType && styles.placeholder]}>
                    {insulinType || 'Select insulin type'}
                  </ThemedText>
                  <IconSymbol
                    name={showInsulinDropdown ? "chevron.up" : "chevron.down"}
                    size={20}
                    color="#999"
                  />
                </TouchableOpacity>
                {showInsulinDropdown && (
                  <View style={styles.dropdownList}>
                    {INSULIN_TYPES.map((type) => (
                      <TouchableOpacity
                        key={type}
                        onPress={() => {
                          setInsulinType(type);
                          setShowInsulinDropdown(false);
                        }}
                        style={styles.dropdownItem}
                      >
                        <ThemedText style={styles.dropdownItemText}>{type}</ThemedText>
                        {insulinType === type && (
                          <IconSymbol name="checkmark" size={20} color="#FF6B6B" />
                        )}
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>

              {/* Units */}
              <Input
                label="Units"
                placeholder="Enter units"
                value={units}
                onChangeText={setUnits}
                keyboardType="decimal-pad"
                icon="calculator"
              />

              {/* Glucose Level */}
              <Input
                label="Glucose Level (mg/dL)"
                placeholder="Enter glucose level"
                value={glucose}
                onChangeText={setGlucose}
                keyboardType="decimal-pad"
                icon="heart"
              />

              <Button
                title="Log Insulin"
                onPress={handleLogInsulin}
                fullWidth
                icon="checkmark-circle"
                style={styles.submitButton}
              />
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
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
  logsContainer: {
    paddingHorizontal: 24,
    paddingBottom: 8,
  },
  logCard: {
    marginBottom: 12,
  },
  logContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  logIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logInfo: {
    flex: 1,
    minWidth: 0,
  },
  logType: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2C3E50',
    marginBottom: 6,
  },
  logMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  logTime: {
    fontSize: 13,
    color: '#888',
    fontWeight: '500',
  },
  logDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CCC',
  },
  logGlucose: {
    fontSize: 13,
    fontWeight: '600',
  },
  glucoseBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginLeft: 4,
  },
  glucoseBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  unitsContainer: {
    alignItems: 'flex-end',
  },
  unitsValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#FF6B6B',
    letterSpacing: -0.3,
  },
  unitsUnit: {
    fontSize: 11,
    color: '#888',
    fontWeight: '600',
    textTransform: 'uppercase',
    marginTop: 2,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: '#2C3E50',
  },
  closeButton: {
    padding: 4,
  },
  modalBody: {
    padding: 24,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#2C3E50',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#E9ECEF',
    paddingHorizontal: 16,
    minHeight: 56,
  },
  dropdownText: {
    fontSize: 16,
    color: '#2C3E50',
    flex: 1,
  },
  placeholder: {
    color: '#999',
  },
  dropdownList: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E9ECEF',
    maxHeight: 200,
    overflow: 'hidden',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dropdownItemText: {
    fontSize: 15,
    color: '#2C3E50',
    flex: 1,
  },
  submitButton: {
    marginTop: 8,
  },
});

