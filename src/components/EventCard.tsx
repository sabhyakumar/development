import React from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';

// Get device width for responsive scaling
const { width } = Dimensions.get('window');

// Define TypeScript props for the component
interface EventCardProps {
  title: string;
  location: string;
  date: string;
  availableSeats: number;
  onPress: () => void;
}

export const EventCard: React.FC<EventCardProps> = ({
  title,
  location,
  date,
  availableSeats,
  onPress,
}) => {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.details}>📍 {location}</Text>
      <Text style={styles.details}>📅 {date}</Text>
      
      <View style={styles.footer}>
        <Text style={[
          styles.seats, 
          { color: availableSeats > 0 ? '#2e7d32' : '#d32f2f' }
        ]}>
          {availableSeats > 0 ? `${availableSeats} seats left` : 'Sold Out'}
        </Text>
        
        <TouchableOpacity style={styles.button} onPress={onPress}>
          <Text style={styles.buttonText}>Register</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    width: width * 0.9, // 90% of screen width responsively
    alignSelf: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3, // Shadow for Android
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 8,
  },
  details: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 4,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#eeeeee',
    paddingTop: 12,
  },
  seats: {
    fontSize: 14,
    fontWeight: '600',
  },
  button: {
    backgroundColor: '#007aff',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});