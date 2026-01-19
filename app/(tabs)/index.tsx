Notifications.requestPermissionsAsync();

import * as Notifications from "expo-notifications";
import { useEffect, useRef, useState } from "react";
import { Animated, FlatList, Modal, Pressable, StyleSheet, Text, TouchableOpacity, useColorScheme, View } from "react-native";

type NotificationInterval = "weekly" | "daily" | "hourly" | "thirtyMinutes" | "none";

interface DropdownProps {
  options: NotificationInterval[];
  selected: NotificationInterval;
  onSelect: (value: NotificationInterval) => void;
  isDark: boolean
}

const messages = [
  "You matter.",
  "Your life matters.",
  "There are people who care about you.",
  "Things get difficult, but you will persevere.",
  "Keep up the great work! You're doing great!",
  "It's okay, don't push yourself too hard.",
  "No one is undeserving of love. Love yourself.",
  "You are not alone in this.",
  "Remember, there is always help if you need it.",
  "It's okay if you don't have clarity right now. Just keep living.",
  "Rest is not failure. It's completely normal.",
  "It's okay to stop and catch your breath.",
  "You don't have to go through this by yourself.",
  "Things can change, even you can't see how yet.",
  "You don't need to believe everything will be okay--just that this moment can pass.",
  "You are worthy of kindness, including from yourself.",
  "Struggling doesn't make you weak.",
  "Your value isn't tied to success or productivity or approval from others.",
  "You deserve care simply because you exist.",
  "Take it one step at a time.",
  "Right now, getting through today is enough.",
];

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false
  })
})

export default function Home() {
  const scheme = useColorScheme(); // "light | "dark"
  const isDark = scheme == "dark";

  const [interval, setInterval] = useState<NotificationInterval>("hourly");
  const [notificationsOn, setNotificationsOn] = useState(false);
  const [message, setMessage] = useState("Tap the button");

  // Animated Values
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Notifications.requestPermissionsAsync();
  }, []);

  function getRandomMessage() {
    return messages[Math.floor(Math.random() * messages.length)];
  }

  function showPositiveMessage() {
    animateMessageChange(getRandomMessage());
  }

  function animateMessageChange(newMessage: string) {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.95,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        })
      ])
    ]).start(() => {
      setMessage(newMessage);
    })
  }

  function getIntervalSeconds(interval: NotificationInterval): number | null {
    switch (interval) {
      case "weekly":
        return 604800; // 7 days
      case "daily":
        return 86400; // 24 hours
      case "hourly":
        return 3600; // 1 hour
      case "thirtyMinutes":
        return 1800; // 30 minutes
      case "none":
      default:
        return null;
    }
  }

  function Dropdown({ options, selected, onSelect, isDark }: DropdownProps) {
    const [open, setOpen] = useState(false);

    return (
      <>
        <Pressable
          style={[
            styles.dropdownButton,
            { backgroundColor: isDark ? "#333" : "#fff" },
          ]}
          onPress={() => setOpen(!open)}
        >
          <Text style={{ color: isDark ? "#fff" : "#000" }}>{selected}</Text>
        </Pressable>

        <Modal transparent visible={open} animationType="fade">
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setOpen(false)}
          />
          <View
            style={[
              styles.dropdownList,
              { backgroundColor: isDark ? "#222" : "#fff" },
            ]}
          >
            <FlatList
              data={options}
              keyExtractor={(item) => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.dropdownItem}
                  onPress={() => {
                    onSelect(item);
                    setOpen(false);
                  }}
                >
                  <Text style={{ color: isDark ? "#fff" : "#000" }}>{item}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </Modal>
      </>
    );
  }

  async function startNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();

    const seconds = getIntervalSeconds(interval);
    if (!seconds) {
      setNotificationsOn(false);
      return;
    }
    const messageToSend = getRandomMessage();

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "UGotThis",
        body: messageToSend,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        repeats: true,
      },
    });

    setNotificationsOn(true);
  }

  async function stopNotifications() {
    await Notifications.cancelAllScheduledNotificationsAsync();
    setNotificationsOn(false);
  }

  return (
    <View style={[styles.container, isDark ? styles.darkBg : styles.lightBg]}>
      <Text style={[styles.title, isDark ? styles.darkText : styles.lightText]}>
        UGotThis
      </Text>
      <Animated.Text 
        style={[
          styles.message, 
          isDark ? styles.darkText : styles.lightText,
          { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }
        ]}
      >
        {message}
      </Animated.Text>

      <Pressable style={styles.button} onPress={showPositiveMessage}>
        <Text style={styles.buttonText}>Get Positivity</Text>
      </Pressable>

      
      <Dropdown
        options={["weekly", "daily", "hourly", "thirtyMinutes", "none"]}
        selected={interval}
        onSelect={(value) => setInterval(value as NotificationInterval)}
        isDark={isDark}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  lightBg: {
    backgroundColor: "#ffffff",
  },
  darkBg: {
    backgroundColor: "#121212",
  },

  lightText: {
    color: "#000000",
  },
  darkText: {
    color: "#ffffff",
  },

  title: {
    fontSize: 48,
    fontWeight: "bold",
    marginBottom: 20,
  },
  message: {
    fontSize: 18,
    marginBottom: 20,
    textAlign: "center",
  },

  button: {
    backgroundColor: "#4f46e5",
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    marginBottom: 15,
  },

  buttonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },

  dropdownButton: {
    borderWidth: 1,
    borderColor: "#4f46e5",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 12,
    minWidth: 150,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  dropdownList: {
    position: "absolute",
    top: 100, // adjust based on your layout
    left: 20, // adjust based on your layout
    width: 200,
    borderRadius: 8,
    elevation: 5,
    shadowColor: "#000",
    shadowOpacity: 0.3,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
    maxHeight: 250,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
});