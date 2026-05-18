import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { BadgeCheck, Camera, MapPin, PackagePlus, Tag } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { AuthRequired } from '../../components/ui/AuthRequired';
import { PrimaryButton } from '../../components/ui/PrimaryButton';
import { CATEGORIES } from '../../constants/categories';
import { colors, radii, shadow } from '../../constants/theme';
import { requireText } from '../../lib/helpers';
import { useAuthStore } from '../../stores/authStore';
import { useListingStore } from '../../stores/listingStore';
import type { ListingCategory, ListingCondition } from '../../types';

const CONDITIONS: ListingCondition[] = ['New', 'Like new', 'Good', 'Fair'];

export default function SellScreen() {
  const addListing = useListingStore((state) => state.addListing);
  const user = useAuthStore((state) => state.user);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [imageUrl, setImageUrl] = useState<string | undefined>();
  const [category, setCategory] = useState<ListingCategory>('Books');
  const [condition, setCondition] = useState<ListingCondition>('Good');

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [4, 3],
      mediaTypes: ['images'],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUrl(result.assets[0]?.uri);
    }
  };

  const handleSubmit = () => {
    try {
      if (!user) {
        throw new Error('Please log in before publishing a listing.');
      }
      requireText(title, 'Title');
      requireText(description, 'Description');
      requireText(location, 'Pickup location');

      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        throw new Error('Price must be greater than zero.');
      }

      const listing = addListing({
        category,
        condition,
        description,
        location,
        imageUrl,
        price: numericPrice,
        sellerId: user.id,
        sellerName: user.name,
        title,
      });

      setTitle('');
      setPrice('');
      setDescription('');
      setLocation('');
      setImageUrl(undefined);
      router.push(`/listing/${listing.id}`);
    } catch (error) {
      Alert.alert('Check your listing', error instanceof Error ? error.message : 'Please try again.');
    }
  };

  if (!user) {
    return (
      <AuthRequired
        message="Log in first so buyers can see who posted the item and message you."
        title="Ready to sell?"
      />
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.eyebrow}>Create listing</Text>
        <Text style={styles.sectionTitle}>Sell something useful</Text>
      </View>

      <Pressable onPress={pickImage} style={styles.imagePicker}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.previewImage} />
        ) : (
          <View style={styles.imageEmpty}>
            <View style={styles.imageIcon}>
              <Camera color={colors.primary} size={28} strokeWidth={2.4} />
            </View>
            <Text style={styles.imageTitle}>Add item photo</Text>
            <Text style={styles.imageSubtitle}>A clear photo helps buyers decide faster.</Text>
          </View>
        )}
      </Pressable>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <PackagePlus color={colors.primary} size={19} strokeWidth={2.4} />
          <Text style={styles.cardTitle}>Basic info</Text>
        </View>

        <Text style={styles.label}>Title</Text>
        <TextInput
          onChangeText={setTitle}
          placeholder="Macroeconomics textbook"
          placeholderTextColor={colors.muted2}
          style={styles.input}
          value={title}
        />

        <Text style={styles.label}>Price</Text>
        <TextInput
          keyboardType="numeric"
          onChangeText={setPrice}
          placeholder="RM"
          placeholderTextColor={colors.muted2}
          style={styles.input}
          value={price}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          multiline
          onChangeText={setDescription}
          placeholder="Condition, accessories, pickup notes"
          placeholderTextColor={colors.muted2}
          style={[styles.input, styles.textArea]}
          textAlignVertical="top"
          value={description}
        />
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <Tag color={colors.primary} size={19} strokeWidth={2.4} />
          <Text style={styles.cardTitle}>Category</Text>
        </View>
        <View style={styles.optionGrid}>
          {CATEGORIES.map((item) => (
            <Pressable
              key={item}
              onPress={() => setCategory(item)}
              style={[styles.option, item === category && styles.optionActive]}
            >
              <Text style={[styles.optionText, item === category && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <BadgeCheck color={colors.primary} size={19} strokeWidth={2.4} />
          <Text style={styles.cardTitle}>Condition</Text>
        </View>
        <View style={styles.optionGrid}>
          {CONDITIONS.map((item) => (
            <Pressable
              key={item}
              onPress={() => setCondition(item)}
              style={[styles.option, item === condition && styles.optionActive]}
            >
              <Text style={[styles.optionText, item === condition && styles.optionTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.sectionCard}>
        <View style={styles.sectionHeader}>
          <MapPin color={colors.primary} size={19} strokeWidth={2.4} />
          <Text style={styles.cardTitle}>Pickup spot</Text>
        </View>
        <Text style={styles.label}>Location</Text>
        <TextInput
          onChangeText={setLocation}
          placeholder="Campus or area"
          placeholderTextColor={colors.muted2}
          style={styles.input}
          value={location}
        />
      </View>

      <PrimaryButton icon={PackagePlus} label="Publish listing" onPress={handleSubmit} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    gap: 20,
    padding: 20,
    paddingBottom: 32,
  },
  header: {
    gap: 4,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '600',
    lineHeight: 34,
    marginBottom: 4,
  },
  cardTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
  },
  imagePicker: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderStyle: 'dashed',
    borderWidth: 1,
    minHeight: 190,
    overflow: 'hidden',
    ...shadow,
  },
  imageEmpty: {
    alignItems: 'center',
    flex: 1,
    gap: 6,
    justifyContent: 'center',
    minHeight: 190,
    padding: 20,
  },
  imageIcon: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.full,
    height: 58,
    justifyContent: 'center',
    marginBottom: 4,
    width: 58,
  },
  imageTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '600',
  },
  imageSubtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  previewImage: {
    aspectRatio: 4 / 3,
    width: '100%',
  },
  label: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '500',
  },
  input: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.sm,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 16,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  textArea: {
    minHeight: 110,
  },
  optionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    backgroundColor: colors.card,
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  optionActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  optionText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: '500',
  },
  optionTextActive: {
    color: '#ffffff',
  },
  sectionCard: {
    backgroundColor: colors.card,
    borderTopColor: colors.borderSoft,
    borderTopWidth: 1,
    gap: 12,
    paddingTop: 20,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});
