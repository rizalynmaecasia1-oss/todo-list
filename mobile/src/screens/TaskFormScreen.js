import { useLayoutEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import * as tasksApi from '../api/tasks';
import Banner from '../components/Banner';
import Button from '../components/Button';
import Input from '../components/Input';
import { CATEGORIES, PRIORITIES } from '../config';
import { colors } from '../theme';
import { addDaysYMD, formatDate, isValidYMD, todayYMD } from '../utils/date';

// One screen for both CREATE (no params) and EDIT (params.task) + DELETE.
export default function TaskFormScreen({ route, navigation }) {
  const editing = route.params?.task || null;

  const [title, setTitle] = useState(editing?.task ?? '');
  const [description, setDescription] = useState(editing?.description ?? '');
  const [category, setCategory] = useState(editing?.category ?? CATEGORIES[0]);
  const [priority, setPriority] = useState(editing?.priority ?? 'medium');
  const [dueDate, setDueDate] = useState(editing?.due_date ?? todayYMD());
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');
  const [errors, setErrors] = useState({});

  useLayoutEffect(() => {
    navigation.setOptions({ title: editing ? 'Edit Task' : 'New Task' });
  }, [navigation, editing]);

  const save = async () => {
    setFormError('');
    setErrors({});

    // quick client-side check; Laravel still validates everything on the server
    if (dueDate && !isValidYMD(dueDate)) {
      setErrors({ due_date: ['Use the format YYYY-MM-DD, e.g. 2026-12-31.'] });
      return;
    }

    const payload = {
      task: title.trim(),
      description: description.trim() || null,
      category,
      priority,
      due_date: dueDate,
    };

    setSaving(true);
    try {
      if (editing) {
        await tasksApi.update(editing.id, payload); // UPDATE
      } else {
        await tasksApi.create(payload); // CREATE
      }
      navigation.goBack(); // the previous screen reloads itself on focus
    } catch (e) {
      setFormError(e.status === 422 ? 'Please fix the highlighted fields.' : e.message);
      setErrors(e.errors || {});
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert('Delete task', 'This cannot be undone. Delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: remove },
    ]);
  };

  const remove = async () => {
    setDeleting(true);
    try {
      await tasksApi.remove(editing.id); // DELETE
      navigation.popToTop(); // back to the task list
    } catch (e) {
      setDeleting(false);
      if (e.status === 404) {
        navigation.popToTop(); // already deleted somewhere else
      } else {
        Alert.alert('Could not delete task', e.message);
      }
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Banner message={formError} />

        <Input label="Task" value={title} onChangeText={setTitle} placeholder="What do you need to do?" error={errors.task?.[0]} />

        <Input
          label="Description (optional)"
          value={description}
          onChangeText={setDescription}
          placeholder="Add some notes..."
          multiline
          error={errors.description?.[0]}
        />

        <Text style={styles.label}>Category</Text>
        <OptionRow options={CATEGORIES} value={category} onChange={setCategory} />
        {errors.category ? <Text style={styles.error}>{errors.category[0]}</Text> : null}

        <Text style={styles.label}>Priority</Text>
        <OptionRow options={PRIORITIES} value={priority} onChange={setPriority} capitalize />
        {errors.priority ? <Text style={styles.error}>{errors.priority[0]}</Text> : null}

        <Input
          label="Due date (YYYY-MM-DD)"
          value={dueDate}
          onChangeText={setDueDate}
          placeholder="2026-12-31"
          keyboardType="numbers-and-punctuation"
          maxLength={10}
          error={errors.due_date?.[0]}
          style={{ marginBottom: 0 }}
        />
        <View style={styles.quickRow}>
          <Quick label="Today" onPress={() => setDueDate(todayYMD())} />
          <Quick label="Tomorrow" onPress={() => setDueDate(addDaysYMD(1))} />
          <Quick label="Next week" onPress={() => setDueDate(addDaysYMD(7))} />
        </View>
        {isValidYMD(dueDate) ? <Text style={styles.hint}>{formatDate(dueDate)}</Text> : null}

        <Button
          title={editing ? 'Save changes' : 'Add task'}
          onPress={save}
          loading={saving}
          disabled={deleting}
          style={{ marginTop: 20 }}
        />

        {editing ? (
          <Button
            title="Delete task"
            variant="danger"
            onPress={confirmDelete}
            loading={deleting}
            disabled={saving}
            style={{ marginTop: 12 }}
          />
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function OptionRow({ options, value, onChange, capitalize }) {
  return (
    <View style={styles.optionRow}>
      {options.map((opt) => (
        <Pressable key={opt} onPress={() => onChange(opt)} style={[styles.option, value === opt && styles.optionActive]}>
          <Text style={[styles.optionText, value === opt && styles.optionTextActive, capitalize && { textTransform: 'capitalize' }]}>
            {opt}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function Quick({ label, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.quick}>
      <Text style={styles.quickText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: '600', color: colors.text, marginBottom: 6 },
  optionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  option: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#fff', borderWidth: 1, borderColor: colors.border },
  optionActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { fontSize: 14, color: colors.text, fontWeight: '600' },
  optionTextActive: { color: '#fff' },
  quickRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  quick: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16, backgroundColor: colors.primarySoft },
  quickText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  hint: { color: colors.muted, fontSize: 13, marginTop: 8 },
  error: { color: colors.danger, fontSize: 13, marginTop: -8, marginBottom: 12 },
});
