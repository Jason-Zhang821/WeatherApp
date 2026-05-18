import { router, useLocalSearchParams } from 'expo-router';
import { Trash2 } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AuthRequired } from '../../components/ui/AuthRequired';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { colors, radii } from '../../constants/theme';
import { requireText } from '../../lib/helpers';
import { useAddressStore } from '../../stores/addressStore';
import { useAuthStore } from '../../stores/authStore';

export default function AddressEditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const user = useAuthStore((state) => state.user);
  const addAddress = useAddressStore((state) => state.addAddress);
  const deleteAddress = useAddressStore((state) => state.deleteAddress);
  const getAddressById = useAddressStore((state) => state.getAddressById);
  const updateAddress = useAddressStore((state) => state.updateAddress);
  const existingAddress = id ? getAddressById(String(id)) : undefined;

  const [label, setLabel] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [phone, setPhone] = useState('');
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [notes, setNotes] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    if (!existingAddress) {
      return;
    }

    setLabel(existingAddress.label);
    setReceiverName(existingAddress.receiverName);
    setPhone(existingAddress.phone);
    setLine1(existingAddress.line1);
    setLine2(existingAddress.line2 ?? '');
    setCity(existingAddress.city);
    setStateName(existingAddress.state);
    setPostalCode(existingAddress.postalCode);
    setNotes(existingAddress.notes ?? '');
    setIsDefault(existingAddress.isDefault);
  }, [existingAddress]);

  if (!user) {
    return (
      <AuthRequired
        message="Log in before adding or editing saved addresses."
        title="Addresses need an account"
      />
    );
  }

  const handleSave = () => {
    try {
      requireText(label, 'Address label');
      requireText(receiverName, 'Receiver name');
      requireText(phone, 'Phone number');
      requireText(line1, 'Address line');
      requireText(city, 'City');
      requireText(stateName, 'State');
      requireText(postalCode, 'Postal code');

      const input = {
        city: city.trim(),
        isDefault,
        label: label.trim(),
        line1: line1.trim(),
        line2: line2.trim() || undefined,
        notes: notes.trim() || undefined,
        phone: phone.trim(),
        postalCode: postalCode.trim(),
        receiverName: receiverName.trim(),
        state: stateName.trim(),
      };

      if (existingAddress) {
        updateAddress(existingAddress.id, input);
      } else {
        addAddress(input);
      }

      router.back();
    } catch (error) {
      Alert.alert('Check your address', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  const handleDelete = () => {
    if (!existingAddress) {
      return;
    }

    deleteAddress(existingAddress.id);
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.eyebrow}>{existingAddress ? 'Edit address' : 'New address'}</Text>
        <Text style={styles.title}>Where should items go?</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Label</Text>
        <TextInput
          onChangeText={setLabel}
          placeholder="Home, Hostel, Campus gate"
          placeholderTextColor={colors.muted2}
          style={styles.input}
          value={label}
        />

        <Text style={styles.label}>Receiver name</Text>
        <TextInput
          onChangeText={setReceiverName}
          placeholder="Full name"
          placeholderTextColor={colors.muted2}
          style={styles.input}
          value={receiverName}
        />

        <Text style={styles.label}>Phone</Text>
        <TextInput
          keyboardType="phone-pad"
          onChangeText={setPhone}
          placeholder="012-345 6789"
          placeholderTextColor={colors.muted2}
          style={styles.input}
          value={phone}
        />

        <Text style={styles.label}>Address line 1</Text>
        <TextInput
          onChangeText={setLine1}
          placeholder="Building, street, unit"
          placeholderTextColor={colors.muted2}
          style={styles.input}
          value={line1}
        />

        <Text style={styles.label}>Address line 2</Text>
        <TextInput
          onChangeText={setLine2}
          placeholder="Optional landmark or floor"
          placeholderTextColor={colors.muted2}
          style={styles.input}
          value={line2}
        />

        <View style={styles.twoColumn}>
          <View style={styles.column}>
            <Text style={styles.label}>City</Text>
            <TextInput
              onChangeText={setCity}
              placeholder="Subang Jaya"
              placeholderTextColor={colors.muted2}
              style={styles.input}
              value={city}
            />
          </View>
          <View style={styles.column}>
            <Text style={styles.label}>Postcode</Text>
            <TextInput
              keyboardType="number-pad"
              onChangeText={setPostalCode}
              placeholder="47500"
              placeholderTextColor={colors.muted2}
              style={styles.input}
              value={postalCode}
            />
          </View>
        </View>

        <Text style={styles.label}>State</Text>
        <TextInput
          onChangeText={setStateName}
          placeholder="Selangor"
          placeholderTextColor={colors.muted2}
          style={styles.input}
          value={stateName}
        />

        <Text style={styles.label}>Notes</Text>
        <TextInput
          multiline
          onChangeText={setNotes}
          placeholder="Delivery note or preferred meetup detail"
          placeholderTextColor={colors.muted2}
          style={[styles.input, styles.textArea]}
          textAlignVertical="top"
          value={notes}
        />

        <Pressable onPress={() => setIsDefault((value) => !value)} style={styles.defaultRow}>
          <View style={[styles.checkbox, isDefault && styles.checkboxActive]}>
            {isDefault ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
          <Text style={styles.defaultText}>Use as default address</Text>
        </Pressable>
      </View>

      <PrimaryButton label="Save address" onPress={handleSave} />

      {existingAddress ? (
        <Pressable onPress={handleDelete} style={styles.deleteButton}>
          <Trash2 color={colors.danger} size={17} strokeWidth={2.4} />
          <Text style={styles.deleteText}>Delete address</Text>
        </Pressable>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    gap: 10,
    padding: 14,
  },
  checkmark: {
    color: colors.card,
    fontSize: 13,
    fontWeight: '600',
  },
  checkbox: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 6,
    borderWidth: 1,
    height: 22,
    justifyContent: 'center',
    width: 22,
  },
  checkboxActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  column: {
    flex: 1,
    gap: 8,
  },
  container: {
    backgroundColor: colors.background,
    gap: 14,
    padding: 16,
    paddingBottom: 28,
  },
  defaultRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
    paddingTop: 4,
  },
  defaultText: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '500',
  },
  deleteButton: {
    alignItems: 'center',
    borderColor: '#f4c7c3',
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 48,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: '600',
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  header: {
    gap: 5,
  },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 15,
    paddingHorizontal: 13,
    paddingVertical: 11,
  },
  label: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  textArea: {
    minHeight: 88,
  },
  title: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '600',
  },
  twoColumn: {
    flexDirection: 'row',
    gap: 10,
  },
});
