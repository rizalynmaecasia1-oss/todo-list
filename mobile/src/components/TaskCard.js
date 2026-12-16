import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, priorityColors } from '../theme';
import { formatDate, isOverdue } from '../utils/date';

export default function TaskCard({ task, onPress, onToggle }) {
  const overdue = isOverdue(task.due_date, task.completed);
  const priority = priorityColors[task.priority] || priorityColors.medium;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}>
      <Pressable onPress={onToggle} hitSlop={10} style={styles.check}>
        <Ionicons
          name={task.completed ? 'checkmark-circle' : 'ellipse-outline'}
          size={28}
          color={task.completed ? colors.success : colors.muted}
        />
      </Pressable>

      <View style={styles.body}>
        <Text style={[styles.title, task.completed && styles.done]} numberOfLines={2}>
          {task.task}
        </Text>

        <View style={styles.row}>
          <View style={[styles.badge, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.badgeText, { color: colors.primary }]}>{task.category}</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: priority.bg }]}>
            <Text style={[styles.badgeText, { color: priority.fg }]}>{task.priority}</Text>
          </View>
          <Text style={[styles.date, overdue && { color: colors.danger, fontWeight: '600' }]}>
            {overdue ? 'Overdue · ' : ''}
            {formatDate(task.due_date)}
          </Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={20} color={colors.border} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  check: { marginRight: 12 },
  body: { flex: 1 },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  done: { textDecorationLine: 'line-through', color: colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 8, gap: 6 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 20 },
  badgeText: { fontSize: 12, fontWeight: '600', textTransform: 'capitalize' },
  date: { fontSize: 12, color: colors.muted, marginLeft: 2 },
});
