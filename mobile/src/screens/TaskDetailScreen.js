import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as tasksApi from '../api/tasks';
import Banner from '../components/Banner';
import Button from '../components/Button';
import Loading from '../components/Loading';
import { colors, priorityColors } from '../theme';
import { formatDate, isOverdue } from '../utils/date';

export default function TaskDetailScreen({ route, navigation }) {
  const { id } = route.params;
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [toggling, setToggling] = useState(false);

  const load = useCallback(
    async (mode = 'silent') => {
      if (mode === 'refresh') setRefreshing(true);
      try {
        const res = await tasksApi.get(id);
        setTask(res.data);
        setError('');
      } catch (e) {
        if (e.status === 404) {
          navigation.goBack(); // task was deleted
          return;
        }
        setError(e.message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [id, navigation]
  );

  // Reload whenever the screen is focused (e.g. coming back from the edit form).
  useFocusEffect(
    useCallback(() => {
      load('silent');
    }, [load])
  );

  const toggle = async () => {
    setToggling(true);
    try {
      const res = await tasksApi.toggle(id);
      setTask(res.data);
    } catch (e) {
      Alert.alert('Could not update task', e.message);
    } finally {
      setToggling(false);
    }
  };

  if (loading) return <Loading />;

  if (!task) {
    return (
      <View style={styles.errorBox}>
        <Banner message={error || 'Task not found.'} />
        <Button title="Try again" variant="outline" onPress={() => { setLoading(true); load('silent'); }} />
      </View>
    );
  }

  const overdue = isOverdue(task.due_date, task.completed);
  const priority = priorityColors[task.priority] || priorityColors.medium;

  return (
    <ScrollView
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load('refresh')} tintColor={colors.primary} colors={[colors.primary]} />}
    >
      <Banner message={error} />

      <View style={[styles.status, { backgroundColor: task.completed ? colors.successSoft : colors.warningSoft }]}>
        <Text style={{ color: task.completed ? colors.success : colors.warning, fontWeight: '700' }}>
          {task.completed ? '✓ Done' : 'Pending'}
        </Text>
      </View>

      <Text style={[styles.title, task.completed && styles.strike]}>{task.task}</Text>

      <View style={styles.card}>
        <Row label="Category" value={task.category} />
        <Row label="Priority">
          <View style={[styles.badge, { backgroundColor: priority.bg }]}>
            <Text style={{ color: priority.fg, fontWeight: '700', textTransform: 'capitalize' }}>{task.priority}</Text>
          </View>
        </Row>
        <Row
          label="Due date"
          value={`${formatDate(task.due_date)}${overdue ? '  (overdue)' : ''}`}
          valueStyle={overdue ? { color: colors.danger, fontWeight: '700' } : null}
        />
        <Row label="Description" value={task.description || 'No description'} last />
      </View>

      <Button
        title={task.completed ? 'Mark as pending' : 'Mark as done'}
        onPress={toggle}
        loading={toggling}
        style={styles.btn}
      />
      <Button title="Edit task" variant="outline" onPress={() => navigation.navigate('TaskForm', { task })} style={styles.btn} />
    </ScrollView>
  );
}

function Row({ label, value, valueStyle, children, last }) {
  return (
    <View style={[styles.row, last && { borderBottomWidth: 0 }]}>
      <Text style={styles.rowLabel}>{label}</Text>
      {children || <Text style={[styles.rowValue, valueStyle]}>{value}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  errorBox: { flex: 1, padding: 24, justifyContent: 'center', backgroundColor: colors.background },
  status: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, marginBottom: 10 },
  title: { fontSize: 24, fontWeight: '800', color: colors.text, marginBottom: 16 },
  strike: { textDecorationLine: 'line-through', color: colors.muted },
  card: { backgroundColor: colors.card, borderRadius: 14, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 14 },
  row: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: 12, color: colors.muted, marginBottom: 4 },
  rowValue: { fontSize: 16, color: colors.text },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  btn: { marginTop: 14 },
});
