import { StyleSheet, Text, View } from 'react-native';

type SoldWatermarkProps = {
  compact?: boolean;
};

export function SoldWatermark({ compact = false }: SoldWatermarkProps) {
  return (
    <View style={styles.overlay} pointerEvents="none">
      <View style={[styles.stamp, compact && styles.stampCompact]}>
        <Text style={[styles.text, compact && styles.textCompact]}>SOLD</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(17, 24, 39, 0.2)',
    bottom: 0,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  stamp: {
    borderColor: 'rgba(255, 255, 255, 0.76)',
    borderRadius: 8,
    borderWidth: 3,
    paddingHorizontal: 26,
    paddingVertical: 8,
    transform: [{ rotate: '-14deg' }],
  },
  stampCompact: {
    borderRadius: 6,
    borderWidth: 2,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  text: {
    color: 'rgba(255, 255, 255, 0.82)',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: 0,
  },
  textCompact: {
    fontSize: 16,
  },
});
