import React, { useState, useRef, useEffect } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  ScrollView, 
  Dimensions, 
  TouchableOpacity, 
  NativeSyntheticEvent, 
  NativeScrollEvent,
  ActivityIndicator,
  FlatList,
  TextInput,
  Alert
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

// Vector Icons Import
import { Ionicons } from '@expo/vector-icons';

// --- IMPORT LIVE SUPABASE BRIDGE CLIENT ---
import { supabase } from './supabase';

// Internal Project Imports
import { OnboardingScreen } from './src/components/OnboardingScreen';
import { EventCard } from './src/components/EventCard';

const { width, height } = Dimensions.get('window');

// --- Mock Data ---
const ONBOARDING_SLIDES = [
  { id: 0, title: "Welcome to Bitstec", description: "Your all-in-one ecosystem for driving digital transformation, supporting local MSMEs, and exploring industrial tech innovations.", backgroundColor: '#1e3a8a', icon: '🚀' },
  { id: 1, title: "Explore Tech Events", description: "Stay connected with regional tech summits, dynamic ecosystem hackathons, and corporate innovation seminars happening near you.", backgroundColor: '#0d9488', icon: '📅' },
  { id: 2, title: "Solve Real Problems", description: "Browse verified industrial problem statements posted directly by MSMEs and offer your tech solutions to drive real-world impact.", backgroundColor: '#7c3aed', icon: '💡' },
  { id: 3, title: "Secure Verification", description: "Experience seamless, enterprise-grade access using fast email OTP checks and unified single-sign-on protocols.", backgroundColor: '#2563eb', icon: '🛡️' },
  { id: 4, title: "Get Started Now", description: "Join the Bitstec network today as an innovator, business owner, or ecosystem partner. Your journey begins here.", backgroundColor: '#059669', icon: '✨' },
];

const MOCK_EVENTS = [
  { id: '1', title: 'Regional Tech Summit 2026', location: 'Convention Center, Hub', date: 'June 15, 2026', availableSeats: 45 },
  { id: '2', title: 'Ecosystem Hackathon v4', location: 'Bitstec Innovation Lab', date: 'July 02, 2026', availableSeats: 12 },
  { id: '3', title: 'MSME Corporate Seminar', location: 'Industrial Zone Complex', date: 'July 18, 2026', availableSeats: 0 },
];

// --- Tab Screens ---

function HomeScreen() {
  return (
    <SafeAreaView style={styles.tabContainer}>
      <StatusBar style="dark" />
      <View style={styles.homeHeader}>
        <Text style={styles.homeGreeting}>Hello Innovator 👋</Text>
        <Text style={styles.homeSubtitle}>Explore ongoing activities in the ecosystem</Text>
      </View>
      
      <FlatList
        data={MOCK_EVENTS}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 20 }}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <EventCard
            title={item.title}
            location={item.location}
            date={item.date}
            availableSeats={item.availableSeats}
            onPress={() => alert(`Registering for ${item.title}`)}
          />
        )}
      />
    </SafeAreaView>
  );
}

function ProfileScreen({ userEmail }: { userEmail: string }) {
  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) Alert.alert('Error logging out', error.message);
  };

  return (
    <View style={styles.centered}>
      <Ionicons name="person-circle-outline" size={80} color="#1e3a8a" style={{ marginBottom: 16 }} />
      <Text style={styles.placeholderTitle}>Profile Screen</Text>
      <Text style={styles.placeholderSubtitle}>Logged in as: {userEmail}</Text>
      
      <TouchableOpacity 
        style={[styles.authBtn, styles.signInBtn, { width: '80%', marginTop: 24, flexDirection: 'row', justifyContent: 'center' }]} 
        onPress={handleLogout}
      >
        <Ionicons name="log-out-outline" size={20} color="#ffffff" style={{ marginRight: 8 }} />
        <Text style={styles.signInBtnText}>Log Out</Text>
      </TouchableOpacity>
    </View>
  );
}

function SettingsScreen() {
  return (
    <View style={styles.centered}>
      <Ionicons name="settings-outline" size={80} color="#1e3a8a" style={{ marginBottom: 16 }} />
      <Text style={styles.placeholderTitle}>Settings Screen</Text>
      <Text style={styles.placeholderSubtitle}>Configure your ecosystem preferences</Text>
    </View>
  );
}

const Tab = createBottomTabNavigator();

// --- Main Root Component ---
export default function App() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isOnloaded, setIsOnloaded] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Active session tracking states
  const [session, setSession] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // New State: tracks if user chose login, signup, or hasn't selected yet (null)
  const [authMode, setAuthMode] = useState<'login' | 'signup' | null>(null);

  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    const checkOnboardingStatus = async () => {
      try {
        const value = await AsyncStorage.getItem('@has_completed_onboarding');
        if (value !== null) {
          setIsOnloaded(true);
        }
      } catch (error) {
        console.log('Error reading onboarding status:', error);
      } finally {
        setLoading(false);
      }
    };
    checkOnboardingStatus();

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user && !session.user.email_confirmed_at) {
        setSession(null);
      } else {
        setSession(session);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleSignIn = async () => {
    if (!email || !password) return Alert.alert('Error', 'Please fill in all inputs');
    setAuthLoading(true);
    
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    
    if (error) {
      Alert.alert('Login Failed', error.message);
    } else if (data.user && !data.user.email_confirmed_at) {
      await supabase.auth.signOut();
      Alert.alert('Access Denied', 'Please check your inbox and verify your email address first.');
    }
    setAuthLoading(false);
  };

  const handleSignUp = async () => {
    if (!email || !password) return Alert.alert('Error', 'Please fill in all inputs');
    setAuthLoading(true);
    
    const { data, error } = await supabase.auth.signUp({ email, password });
    
    if (error) {
      Alert.alert('Registration Failed', error.message);
    } else if (data.user && !data.user.email_confirmed_at) {
      await supabase.auth.signOut();
      Alert.alert(
        'Verification Required', 
        'An authentication link has been sent to your inbox. Please confirm your email before signing in!'
      );
    }
    setAuthLoading(false);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const contentOffsetX = event.nativeEvent.contentOffset.x;
    const currentIndex = Math.round(contentOffsetX / width);
    if (currentIndex !== currentSlideIndex && currentIndex >= 0 && currentIndex < ONBOARDING_SLIDES.length) {
      setCurrentSlideIndex(currentIndex);
    }
  };

  const handleNext = () => {
    const nextIndex = currentSlideIndex + 1;
    if (nextIndex < ONBOARDING_SLIDES.length) {
      scrollViewRef.current?.scrollTo({ x: nextIndex * width, animated: true });
      setCurrentSlideIndex(nextIndex);
    }
  };

  const handleBack = () => {
    const prevIndex = currentSlideIndex - 1;
    if (prevIndex >= 0) {
      scrollViewRef.current?.scrollTo({ x: prevIndex * width, animated: true });
      setCurrentSlideIndex(prevIndex);
    }
  };

  const handleSkip = () => {
    const lastIndex = ONBOARDING_SLIDES.length - 1;
    scrollViewRef.current?.scrollTo({ x: lastIndex * width, animated: true });
    setCurrentSlideIndex(lastIndex);
  };

  const handleFinishOnboarding = async () => {
    try {
      await AsyncStorage.setItem('@has_completed_onboarding', 'true');
      setIsOnloaded(true);
    } catch (error) {
      console.log('Error saving onboarding status:', error);
    }
  };

  const resetOnboardingForTesting = async () => {
    await AsyncStorage.removeItem('@has_completed_onboarding');
    setIsOnloaded(false);
    await supabase.auth.signOut();
    setAuthMode(null);
    setCurrentSlideIndex(0);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007aff" />
      </View>
    );
  }

  // FLOW STATUS 1: Activated Dashboard Tabs
  if (isOnloaded && session) {
    return (
      <NavigationContainer>
        <Tab.Navigator screenOptions={({ route }) => ({
          tabBarActiveTintColor: '#1e3a8a',
          tabBarInactiveTintColor: '#9ca3af',
          headerShown: false,
          tabBarStyle: { paddingBottom: 8, height: 65, backgroundColor: '#ffffff' },
          tabBarLabelStyle: { fontSize: 12, fontWeight: '500' },
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: keyof typeof Ionicons.glyphMap = 'home';

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Profile') {
              iconName = focused ? 'person' : 'person-outline';
            } else if (route.name === 'Settings') {
              iconName = focused ? 'settings' : 'settings-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
        })}>
          <Tab.Screen name="Home" component={HomeScreen} />
          <Tab.Screen name="Profile">
            {() => <ProfileScreen userEmail={session.user?.email || ''} />}
          </Tab.Screen>
          <Tab.Screen name="Settings" component={SettingsScreen} />
        </Tab.Navigator>
      </NavigationContainer>
    );
  }

  // FLOW STATUS 2: Auth Entry Gate
  if (isOnloaded) {
    return (
      <SafeAreaView style={styles.loginContainer}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.loginContent} keyboardShouldPersistTaps="handled">
          <Text style={styles.loginLogo}>Bitstec</Text>
          <Text style={styles.loginTitle}>Welcome to the Ecosystem</Text>
          <Text style={styles.loginSubtitle}>Empowering MSMEs & Tech Innovators via Supabase Auth</Text>
          
          {/* Menu Selection Option Split */}
          {authMode === null ? (
            <View style={{ width: '100%', marginTop: 20 }}>
              <TouchableOpacity style={[styles.authBtn, styles.signInBtn]} onPress={() => setAuthMode('login')}>
                <Text style={styles.signInBtnText}>Sign In to Account</Text>
              </TouchableOpacity>

              <TouchableOpacity style={[styles.authBtn, styles.signUpBtn]} onPress={() => setAuthMode('signup')}>
                <Text style={styles.signUpBtnText}>Create New Account (Sign Up)</Text>
              </TouchableOpacity>
            </View>
          ) : (
            /* Reveal Context Forms */
            <View style={{ width: '100%' }}>
              <Text style={styles.modeLabel}>
                {authMode === 'login' ? 'Sign In with Credentials' : 'Register New Account'}
              </Text>

              <TextInput 
                style={styles.inputField}
                placeholder="Email Address"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />

              <TextInput 
                style={styles.inputField}
                placeholder="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoCapitalize="none"
              />

              {authLoading ? (
                <ActivityIndicator size="small" color="#1e3a8a" style={{ marginVertical: 16 }} />
              ) : (
                <>
                  {authMode === 'login' ? (
                    <TouchableOpacity style={[styles.authBtn, styles.signInBtn]} onPress={handleSignIn}>
                      <Text style={styles.signInBtnText}>Log In Now</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity style={[styles.authBtn, styles.signUpBtn]} onPress={handleSignUp}>
                      <Text style={styles.signUpBtnText}>Register Now</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity style={styles.backLink} onPress={() => setAuthMode(null)}>
                    <Text style={styles.backLinkText}>← Choose a different option</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}

          <TouchableOpacity style={styles.resetBtn} onPress={resetOnboardingForTesting}>
            <Text style={styles.resetBtnText}>[Dev Tool: Reset Onboarding Memory]</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  // FLOW STATUS 3: Onboarding Carousel
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: ONBOARDING_SLIDES[currentSlideIndex].backgroundColor }]}>
      <StatusBar style="light" />
      
      <View style={styles.header}>
        {currentSlideIndex < ONBOARDING_SLIDES.length - 1 ? (
          <TouchableOpacity onPress={handleSkip} style={styles.skipBtn}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.skipBtn} />
        )}
      </View>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        style={styles.scrollLayer}
      >
        {ONBOARDING_SLIDES.map((slide) => (
          <OnboardingScreen 
            key={slide.id}
            title={slide.title}
            description={slide.description}
            icon={slide.icon}
          />
        ))}
      </ScrollView>

      <View style={styles.footerContainer}>
        <View style={styles.indicatorContainer}>
          {ONBOARDING_SLIDES.map((_, index) => (
            <View 
              key={index} 
              style={[styles.dot, index === currentSlideIndex ? styles.activeDot : styles.inactiveDot]} 
            />
          ))}
        </View>

        <View style={styles.actionRow}>
          {currentSlideIndex > 0 ? (
            <TouchableOpacity style={styles.navButton} onPress={handleBack}>
              <Text style={styles.navButtonText}>Back</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.navButtonPlaceholder} />
          )}

          {currentSlideIndex === ONBOARDING_SLIDES.length - 1 ? (
            <TouchableOpacity style={[styles.navButton, styles.getStartedBtn]} onPress={handleFinishOnboarding}>
              <Text style={styles.getStartedText}>Get Started</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.navButton} onPress={handleNext}>
              <Text style={styles.navButtonText}>Next</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f9fafb' },
  tabContainer: { flex: 1, backgroundColor: '#f3f4f6' },
  header: { height: 50, alignItems: 'flex-end', justifyContent: 'center', paddingHorizontal: 20 },
  skipBtn: { padding: 10 },
  skipText: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 16, fontWeight: '600' },
  scrollLayer: { flex: 1 },
  footerContainer: { height: height * 0.18, justifyContent: 'space-between', alignItems: 'center', paddingBottom: 30 },
  indicatorContainer: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center' },
  dot: { height: 8, borderRadius: 4, marginHorizontal: 5 },
  activeDot: { width: 24, backgroundColor: '#ffffff' },
  inactiveDot: { width: 8, backgroundColor: 'rgba(255, 255, 255, 0.4)' },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', width: '100%', paddingHorizontal: 32, alignItems: 'center' },
  navButton: { paddingVertical: 12, paddingHorizontal: 24, borderRadius: 8 },
  navButtonPlaceholder: { width: 80 },
  navButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  getStartedBtn: { backgroundColor: '#ffffff', elevation: 4 },
  getStartedText: { color: '#111827', fontSize: 16, fontWeight: '700' },
  
  loginContainer: { flex: 1, backgroundColor: '#f9fafb' },
  loginContent: { flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32, paddingVertical: 40 },
  loginLogo: { fontSize: 38, fontWeight: '900', color: '#1e3a8a', marginBottom: 8, letterSpacing: 0.5 },
  loginTitle: { fontSize: 22, fontWeight: '700', color: '#1f2937', marginBottom: 4 },
  loginSubtitle: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginBottom: 32, paddingHorizontal: 16, lineHeight: 20 },
  
  inputField: { width: '100%', backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#d1d5db', padding: 14, borderRadius: 10, marginBottom: 16, fontSize: 16, color: '#1f2937' },
  
  authBtn: { width: '100%', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginBottom: 16, elevation: 2 },
  signInBtn: { backgroundColor: '#1e3a8a' },
  signInBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 16 },
  signUpBtn: { backgroundColor: '#ffffff', borderWidth: 2, borderColor: '#1e3a8a' },
  signUpBtnText: { color: '#1e3a8a', fontWeight: '700', fontSize: 16 },
  resetBtn: { marginTop: 24, padding: 10 },
  resetBtnText: { color: '#ef4444', fontSize: 12, fontWeight: '600', letterSpacing: 0.5 },

  homeHeader: { padding: 24, backgroundColor: '#ffffff', borderBottomWidth: 1, borderBottomColor: '#e5e7eb', marginBottom: 12 },
  homeGreeting: { fontSize: 26, fontWeight: '800', color: '#111827', marginBottom: 4 },
  homeSubtitle: { fontSize: 14, color: '#4b5563' },

  placeholderTitle: { fontSize: 22, fontWeight: '700', color: '#1f2937', marginBottom: 4 },
  placeholderSubtitle: { fontSize: 14, color: '#6b7280', textAlign: 'center' },
  
  modeLabel: { fontSize: 16, fontWeight: '600', color: '#4b5563', marginBottom: 16, textAlign: 'center' },
  backLink: { marginTop: 8, padding: 12, alignItems: 'center' },
  backLinkText: { color: '#4b5563', fontWeight: '600', fontSize: 14 }
});