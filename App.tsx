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
  ActivityIndicator
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { OnboardingScreen } from './src/components/OnboardingScreen';

const { width, height } = Dimensions.get('window');

const ONBOARDING_SLIDES = [
  { id: 0, title: "Welcome to Bitstec", description: "Your all-in-one ecosystem for driving digital transformation, supporting local MSMEs, and exploring industrial tech innovations.", backgroundColor: '#1e3a8a', icon: '🚀' },
  { id: 1, title: "Explore Tech Events", description: "Stay connected with regional tech summits, dynamic ecosystem hackathons, and corporate innovation seminars happening near you.", backgroundColor: '#0d9488', icon: '📅' },
  { id: 2, title: "Solve Real Problems", description: "Browse verified industrial problem statements posted directly by MSMEs and offer your tech solutions to drive real-world impact.", backgroundColor: '#7c3aed', icon: '💡' },
  { id: 3, title: "Secure Verification", description: "Experience seamless, enterprise-grade access using fast email OTP checks and unified single-sign-on protocols.", backgroundColor: '#2563eb', icon: '🛡️' },
  { id: 4, title: "Get Started Now", description: "Join the Bitstec network today as an innovator, business owner, or ecosystem partner. Your journey begins here.", backgroundColor: '#059669', icon: '✨' },
];

export default function App() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isOnloaded, setIsOnloaded] = useState(false);
  const [loading, setLoading] = useState(true);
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
  }, []);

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
    setCurrentSlideIndex(0);
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#007aff" />
      </View>
    );
  }

  if (isOnloaded) {
    return (
      <SafeAreaView style={styles.loginContainer}>
        <StatusBar style="dark" />
        <View style={styles.loginContent}>
          <Text style={styles.loginLogo}>Bitstec</Text>
          <Text style={styles.loginTitle}>Welcome to the Ecosystem</Text>
          <Text style={styles.loginSubtitle}>Empowering MSMEs & Tech Innovators via Supabase Auth</Text>
          
          <TouchableOpacity 
            style={[styles.authBtn, styles.signInBtn]} 
            onPress={() => alert('Supabase Sign-In Engine triggering next!')}
          >
            <Text style={styles.signInBtnText}>Sign In to Account</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.authBtn, styles.signUpBtn]} 
            onPress={() => alert('Supabase Sign-Up Registration triggering next!')}
          >
            <Text style={styles.signUpBtnText}>Create New Account (Sign Up)</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.resetBtn} onPress={resetOnboardingForTesting}>
            <Text style={styles.resetBtnText}>[Dev Tool: Reset Onboarding Memory]</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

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
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    height: 50,
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  skipBtn: { padding: 10 },
  skipText: { color: 'rgba(255, 255, 255, 0.7)', fontSize: 16, fontWeight: '600' },
  scrollLayer: { flex: 1 },
  footerContainer: {
    height: height * 0.18,
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 30,
  },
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
  loginContent: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  loginLogo: { fontSize: 38, fontWeight: '900', color: '#1e3a8a', marginBottom: 8, letterSpacing: 0.5 },
  loginTitle: { fontSize: 22, fontWeight: '700', color: '#1f2937', marginBottom: 4 },
  loginSubtitle: { fontSize: 14, color: '#6b7280', textAlign: 'center', marginBottom: 48, paddingHorizontal: 16, lineHeight: 20 },
  authBtn: { width: '100%', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginBottom: 16, elevation: 2 },
  signInBtn: { backgroundColor: '#1e3a8a' },
  signInBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 16 },
  signUpBtn: { backgroundColor: '#ffffff', borderWidth: 2, borderColor: '#1e3a8a' },
  signUpBtnText: { color: '#1e3a8a', fontWeight: '700', fontSize: 16 },
  resetBtn: { marginTop: 32, padding: 10 },
  resetBtnText: { color: '#ef4444', fontSize: 12, fontWeight: '600', letterSpacing: 0.5 }
});