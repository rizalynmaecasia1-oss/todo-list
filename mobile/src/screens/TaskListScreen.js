import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useRef, useState } from 'react';
import {
  Alert, FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import * as tasksApi from '../api/tasks';
import Banner from '../components/Banner';
import Button from '../components/Button';
import Loading from '../components/Loading';
import TaskCard from '../components/TaskCard';
import { CATEGORIES } from '../config';
import { useAuth } from '../context/AuthContext';
import { colors } from '../theme';

const STATUSES = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'pending' },
  { label: 'Done', value: 'done' },
];

export default function TaskListScreen({ navigation }) {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [meta, setMeta] = useState({ total: 0, done: 0, pending: 0 });
  const [loading, setLoading] = useState(true); // first load spinner
  const [refreshing, setRefreshing] = useState(false); // pull-to-refresh
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');

  const requestId = useRef(0);
  const hasLoaded = useRef(false);

  const load = useCallback(
    async (mode = 'silent') => {
      const id = ++requestId.current; // ignore out-of-date responses
      if (mode === 'initial') setLoading(true);
      if (mode === 'refresh') setRefreshing(true);

      try {
        const res = await tasksApi.list({ search: search.trim(), status, category });
        if (id !== requestId.current) return;
        setTasks(res.data);
        setMeta(res.meta);
        setError('');
      } catch (e) {
        if (id !== requestId.current) return;
        setError(e.message);
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [search, status, category]
  );

  // Runs when the screen gets focus (e.g. after creating/editing a task)
  // and again whenever a filter changes. Search is debounced.
  useFocusEffect(
    useCallback(() => {
      const mode = hasLoaded.current ? 'silent' : 'initial';
      hasLoaded.current = true;
      const timer = setTimeout(() => load(mode), search ? 350 : 0);
      return () => clearTimeout(timer);
    }, [load, search])
  );

  const toggleTask = async (task) => {
    try {
      const res = await tasksApi.toggle(task.id);
      load('silent'); // refresh list + counters from the server
      setTasks((current) => current.map((t) => (t.id === task.id ? res.data : t)));
    } catch (e) {
      Alert.alert('Could not update task', e.message);
    }
  };

  if (loading) return <Loading />;

  return (
    <View style={styles.container}>
      <FlatList
        data={tasks}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load('refresh')} tintColor={colors.primary} colors={[colors.primary]} />}
        ListHeaderComponent={
          <View>
            <Text style={styles.hello}>Hello, {user?.name?.split(' ')[0]} 👋</Text>
            <Text style={styles.summary}>
              {meta.pending} pending · {meta.done} done · {meta.total} total
            </Text>

            <Banner message={error} />

            <View style={styles.searchBox}>
              <Ionicons name="search" size={18} color={colors.muted} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search tasks..."
                placeholderTextColor="#9ca3af"
                style={styles.searchInput}
                returnKeyType="search"
              />
              {search ? (
                <Pressable onPress={() => setSearch('')} hitSlop={10}>
                  <Ionicons name="close-circle" size={18} color={colors.muted} />
                </Pressable>
              ) : null}
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips}>
              {STATUSES.map((s) => (
                <Chip key={s.label} label={s.label} active={status === s.value} onPress={() => setStatus(s.value)} />
              ))}
              <View style={styles.divider} />
              <Chip label="Any category" active={category === ''} onPress={() => setCategory('')} />
              {CATEGORIES.map((c) => (
                <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />
              ))}
            </ScrollView>
          </View>
        }
        ListEmptyComponent={
          error ? (
            <Button title="Try again" variant="outline" onPress={() => load('initial')} style={{ marginTop: 20 }} />
          ) : (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>📝</Text>
              <Text style={styles.emptyText}>
                {search || status || category ? 'No tasks match your filters.' : 'No tasks yet. Tap + to add one!'}
              </Text>
            </View>
          )
        }
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onPress={() => navigation.navigate('TaskDetail', { id: item.id })}
            onToggle={() => toggleTask(item)}
          />
        )}
      />

      <Pressable style={styles.fab} onPress={() => navigation.navigate('TaskForm')}>
        <Ionicons name="add" size={32} color="#fff" />
      </Pressable>
    </View>
  );
}

function Chip({ label, active, onPress }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: 16, paddingBottom: 100, flexGrow: 1 },
  hello: { fontSize: 24, fontWeight: '800', color: colors.text },
  summary: { fontSize: 14, color: colors.muted, marginTop: 2, marginBottom: 14 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10,
    borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, gap: 8,
  },
  searchInput: { flex: 1, paddingVertical: 10, fontSize: 15, color: colors.text },
  chips: { marginVertical: 12, flexGrow: 0 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#fff',
    borderWidth: 1, borderColor: colors.border, marginRight: 8,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.text, fontWeight: '600' },
  chipTextActive: { color: '#fff' },
  divider: { width: 1, backgroundColor: colors.border, marginRight: 8 },
  empty: { alignItems: 'center', marginTop: 50 },
  emptyEmoji: { fontSize: 44 },
  emptyText: { fontSize: 15, color: colors.muted, marginTop: 8, textAlign: 'center' },
  fab: {
    position: 'absolute', right: 20, bottom: 24, width: 60, height: 60, borderRadius: 30,
    backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center',
    elevation: 5, shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 3 },
  },
});
