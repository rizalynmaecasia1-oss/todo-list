import { Ionicons } from '@expo/vector-icons';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Loading from '../components/Loading';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import ProfileScreen from '../screens/ProfileScreen';
import RegisterScreen from '../screens/RegisterScreen';
import TaskDetailScreen from '../screens/TaskDetailScreen';
import TaskFormScreen from '../screens/TaskFormScreen';
import TaskListScreen from '../screens/TaskListScreen';
import { colors } from '../theme';

const AuthStack = createNativeStackNavigator();
const TasksStack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

// Not logged in: Login <-> Register
function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

// Tasks tab: List -> Detail -> Form (stack navigation)
function TasksNavigator() {
  return (
    <TasksStack.Navigator
      screenOptions={{
        headerTintColor: colors.primary,
        headerTitleStyle: { color: colors.text },
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <TasksStack.Screen name="TaskList" component={TaskListScreen} options={{ title: 'My Tasks' }} />
      <TasksStack.Screen name="TaskDetail" component={TaskDetailScreen} options={{ title: 'Task Details' }} />
      <TasksStack.Screen name="TaskForm" component={TaskFormScreen} options={{ title: 'Task' }} />
    </TasksStack.Navigator>
  );
}

// Logged in: bottom tabs (Tasks | Profile)
function MainTabs() {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarIcon: ({ color, size }) => (
          <Ionicons name={route.name === 'TasksTab' ? 'checkbox-outline' : 'person-outline'} size={size} color={color} />
        ),
      })}
    >
      <Tabs.Screen name="TasksTab" component={TasksNavigator} options={{ title: 'Tasks' }} />
      <Tabs.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tabs.Navigator>
  );
}

export default function AppNavigator() {
  const { user, booting } = useAuth();

  if (booting) return <Loading />;

  return <NavigationContainer>{user ? <MainTabs /> : <AuthNavigator />}</NavigationContainer>;
}
