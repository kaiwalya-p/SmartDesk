import React, { useRef, useCallback } from 'react';
import {
  Animated, PanResponder, View, Text,
  StyleSheet, TouchableOpacity, Dimensions,
} from 'react-native';
import { Task } from '@/types';
import { useTheme } from '@/hooks/useTheme';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;
const SWIPE_OUT_DURATION = 250;
const ACTION_VISIBLE_THRESHOLD = 40;

const STATUS_COLOR: Record<Task['status'], string> = {
  todo: '#6366f1',
  in_progress: '#f59e0b',
  done: '#10b981',
};
const STATUS_LABEL: Record<Task['status'], string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};
const PRIORITY_COLOR: Record<Task['priority'], string> = {
  high: '#ef4444',
  medium: '#f59e0b',
  low: '#10b981',
};

interface Props {
  task: Task;
  onPress: () => void;
  onComplete: () => void;
  onDelete: () => void;
}

export default function SwipeableTaskCard({
  task, onPress, onComplete, onDelete,
}: Props) {
  const theme = useTheme();
  const position = useRef(new Animated.ValueXY()).current;
  const deleteOpacity = useRef(new Animated.Value(0)).current;
  const completeOpacity = useRef(new Animated.Value(0)).current;

  // Animate card back to center
  const resetPosition = useCallback(() => {
    Animated.spring(position, {
      toValue: { x: 0, y: 0 },
      useNativeDriver: true,
      tension: 40,
      friction: 8,
    }).start();
  }, [position]);

  // Swipe card fully off screen then trigger callback
  const swipeOut = useCallback((direction: 'left' | 'right', callback: () => void) => {
    const x = direction === 'right' ? SCREEN_WIDTH * 1.2 : -SCREEN_WIDTH * 1.2;
    Animated.timing(position, {
      toValue: { x, y: 0 },
      duration: SWIPE_OUT_DURATION,
      useNativeDriver: true,
    }).start(() => {
      position.setValue({ x: 0, y: 0 });
      callback();
    });
  }, [position]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, gesture) => {
        // Only capture horizontal swipes
        return Math.abs(gesture.dx) > Math.abs(gesture.dy) && Math.abs(gesture.dx) > 8;
      },
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: 0 });

        // Fade in action hints as the user swipes
        if (gesture.dx > ACTION_VISIBLE_THRESHOLD) {
          completeOpacity.setValue(Math.min((gesture.dx - ACTION_VISIBLE_THRESHOLD) / 60, 1));
          deleteOpacity.setValue(0);
        } else if (gesture.dx < -ACTION_VISIBLE_THRESHOLD) {
          deleteOpacity.setValue(Math.min((-gesture.dx - ACTION_VISIBLE_THRESHOLD) / 60, 1));
          completeOpacity.setValue(0);
        } else {
          completeOpacity.setValue(0);
          deleteOpacity.setValue(0);
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          swipeOut('right', onComplete);
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          swipeOut('left', onDelete);
        } else {
          resetPosition();
          Animated.parallel([
            Animated.timing(completeOpacity, { toValue: 0, duration: 150, useNativeDriver: true }),
            Animated.timing(deleteOpacity, { toValue: 0, duration: 150, useNativeDriver: true }),
          ]).start();
        }
      },
    })
  ).current;

  // Card rotation based on swipe distance
  const rotation = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH, 0, SCREEN_WIDTH],
    outputRange: ['-4deg', '0deg', '4deg'],
    extrapolate: 'clamp',
  });

  // Slightly scale down the card when swiping
  const scale = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH * 0.5, 0, SCREEN_WIDTH * 0.5],
    outputRange: [0.97, 1, 0.97],
    extrapolate: 'clamp',
  });

  const isDone = task.status === 'done';

  return (
    <View style={styles.container}>
      {/* Right action background — delete (revealed on swipe left) */}
      <Animated.View style={[styles.actionBg, styles.actionBgRight, { opacity: deleteOpacity }]}>
        <Text style={styles.actionIcon}>🗑</Text>
        <Text style={styles.actionLabel}>Delete</Text>
      </Animated.View>

      {/* Left action background — complete (revealed on swipe right) */}
      <Animated.View style={[styles.actionBg, styles.actionBgLeft, { opacity: completeOpacity }]}>
        <Text style={styles.actionIcon}>{isDone ? '↩' : '✓'}</Text>
        <Text style={styles.actionLabel}>{isDone ? 'Undo' : 'Done'}</Text>
      </Animated.View>

      {/* The card itself */}
      <Animated.View
        style={[
          styles.card,
          {
            backgroundColor: theme.colors.card,
            borderColor: theme.colors.borderLight,
          },
          {
            transform: [
              { translateX: position.x },
              { rotate: rotation },
              { scale },
            ],
          },
        ]}
        {...panResponder.panHandlers}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={onPress}
          style={styles.cardInner}
        >
          {/* Checkbox */}
          <TouchableOpacity
            style={[
              styles.checkbox,
              { borderColor: theme.colors.border },
              isDone && { backgroundColor: theme.colors.success, borderColor: theme.colors.success },
            ]}
            onPress={onComplete}
          >
            {isDone && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </TouchableOpacity>

          {/* Content */}
          <View style={styles.cardBody}>
            <Text
              style={[
                styles.cardTitle,
                { color: theme.colors.text },
                isDone && { textDecorationLine: 'line-through', color: theme.colors.textTertiary },
              ]}
              numberOfLines={1}
            >
              {task.title}
            </Text>
            <View style={styles.cardMeta}>
              <View style={[
                styles.badge,
                { backgroundColor: STATUS_COLOR[task.status] + '20' },
              ]}>
                <Text style={[styles.badgeText, { color: STATUS_COLOR[task.status] }]}>
                  {STATUS_LABEL[task.status]}
                </Text>
              </View>
              <View style={[
                styles.badge,
                { backgroundColor: PRIORITY_COLOR[task.priority] + '20' },
              ]}>
                <Text style={[styles.badgeText, { color: PRIORITY_COLOR[task.priority] }]}>
                  {task.priority}
                </Text>
              </View>
              {task.due_date && (
                <Text style={[styles.dueDate, { color: theme.colors.textTertiary }]}>
                  {new Date(task.due_date).toLocaleDateString('en-US', {
                    month: 'short', day: 'numeric',
                  })}
                </Text>
              )}
            </View>
          </View>
        </TouchableOpacity>

        {/* Swipe hint shown on first render */}
        <View style={styles.swipeHint}>
          <Text style={[styles.swipeHintText, { color: theme.colors.textMuted }]}>
            ← swipe →
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 10, height: 90 },

  actionBg: {
    position: 'absolute',
    top: 0, bottom: 0,
    width: '100%',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  actionBgLeft: { backgroundColor: '#10b981', justifyContent: 'flex-start', paddingLeft: 28 },
  actionBgRight: { backgroundColor: '#ef4444', justifyContent: 'flex-end', paddingRight: 28 },
  actionIcon: { fontSize: 20 },
  actionLabel: { color: '#fff', fontWeight: '700', fontSize: 15 },

  card: {
    position: 'absolute',
    left: 0, right: 0, top: 0, bottom: 0,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  checkbox: {
    width: 24, height: 24, borderRadius: 12,
    borderWidth: 2,
    alignItems: 'center', justifyContent: 'center',
    marginRight: 12,
  },
  checkmark: { color: '#fff', fontSize: 13, fontWeight: '700' },
  cardBody: { flex: 1 },
  cardTitle: { fontSize: 14, fontWeight: '600', marginBottom: 6 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  badgeText: { fontSize: 11, fontWeight: '500' },
  dueDate: { fontSize: 11 },
  swipeHint: { position: 'absolute', bottom: 6, right: 12 },
  swipeHintText: { fontSize: 10 },
});