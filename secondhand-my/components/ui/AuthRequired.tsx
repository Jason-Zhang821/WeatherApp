import { Link } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

type AuthRequiredProps = {
  title: string;
  message: string;
};

export function AuthRequired({ title, message }: AuthRequiredProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      <Link href="/(auth)/login" style={styles.button}>
        Log in
      </Link>
      <Link href="/(auth)/register" style={styles.link}>
        Create account
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: '#17202a',
    fontSize: 24,
    fontWeight: '900',
    textAlign: 'center',
  },
  message: {
    color: '#667085',
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 8,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#1f7a5f',
    borderRadius: 8,
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
    overflow: 'hidden',
    paddingHorizontal: 28,
    paddingVertical: 13,
  },
  link: {
    color: '#1f7a5f',
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
  },
});
