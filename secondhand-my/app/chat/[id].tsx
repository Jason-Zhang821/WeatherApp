import { Link, useLocalSearchParams } from 'expo-router';
import { Languages, RotateCcw, Wand2 } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AuthRequired } from '../../components/ui/AuthRequired';
import { colors, radii } from '../../constants/theme';
import { timeAgo } from '../../lib/helpers';
import { detectLanguage, getLanguageName, LANGUAGES, polishMessage, translateMessage } from '../../lib/translation';
import { useAuthStore } from '../../stores/authStore';
import { useChatStore } from '../../stores/chatStore';
import type { ChatMessage, LanguageCode } from '../../types';

type TranslationState = {
  language: LanguageCode;
  text: string;
};

export default function ChatDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const threadId = String(id);
  const user = useAuthStore((state) => state.user);
  const messagesByStore = useChatStore((state) => state.messages);
  const thread = useChatStore((state) => state.getThreadById(threadId));
  const sendMessage = useChatStore((state) => state.sendMessage);
  const [body, setBody] = useState('');
  const [polishOriginal, setPolishOriginal] = useState<string | null>(null);
  const [translations, setTranslations] = useState<Record<string, TranslationState>>({});
  const messages = useMemo(
    () => messagesByStore.filter((message) => message.threadId === threadId),
    [messagesByStore, threadId],
  );

  if (!user) {
    return (
      <AuthRequired
        message="Log in to continue this conversation."
        title="Chat needs an account"
      />
    );
  }

  if (!thread) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>Chat not found</Text>
        <Link href="/(tabs)/chat" style={styles.emptyLink}>
          Back to chats
        </Link>
      </View>
    );
  }

  const handleSend = () => {
    sendMessage(thread.id, user.id, user.name, body);
    setBody('');
    setPolishOriginal(null);
  };

  const handleTranslate = (message: ChatMessage, language: LanguageCode) => {
    setTranslations((current) => ({
      ...current,
      [message.id]: {
        language,
        text: translateMessage(message.body, language),
      },
    }));
  };

  const handlePolish = (language: LanguageCode) => {
    const sourceText = polishOriginal ?? body;

    if (!sourceText.trim()) {
      return;
    }

    setPolishOriginal((current) => current ?? body);
    setBody(polishMessage(sourceText, language));
  };

  const handleUndoPolish = () => {
    if (!polishOriginal) {
      return;
    }

    setBody(polishOriginal);
    setPolishOriginal(null);
  };

  const sellerName = thread.sellerName || thread.buyerName || 'Seller';
  const listingTitle = thread.listingTitle || 'Listing';

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={92}
      style={styles.container}
    >
      <View style={styles.listingStrip}>
        <Text numberOfLines={1} style={styles.listingTitle}>
          {listingTitle}
        </Text>
        <Text style={styles.sellerText}>
          Seller: {sellerName} · Your language: {getLanguageName(user.preferredLanguage)}
        </Text>
      </View>

      <FlatList
        contentContainerStyle={styles.messageList}
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <MessageBubble
            currentUserId={user.id}
            message={item}
            onTranslate={handleTranslate}
            translation={translations[item.id]?.text}
            translationLanguage={translations[item.id]?.language}
            userLanguage={user.preferredLanguage}
          />
        )}
      />

      <View style={styles.languageComposer}>
        <View style={styles.languageComposerTitle}>
          <View style={styles.languageComposerTitleLeft}>
            <Wand2 color={colors.primary} size={16} strokeWidth={2.5} />
            <Text style={styles.languageComposerText}>Polish message</Text>
          </View>
          {polishOriginal ? (
            <Pressable onPress={handleUndoPolish} style={styles.undoPolishButton}>
              <RotateCcw color={colors.primary} size={14} strokeWidth={2.6} />
              <Text style={styles.undoPolishText}>Undo</Text>
            </Pressable>
          ) : null}
        </View>
        <View style={styles.languageActionRow}>
          {LANGUAGES.map((language) => (
            <Pressable key={language.code} onPress={() => handlePolish(language.code)} style={styles.languageAction}>
              <Text style={styles.languageActionText}>{language.nativeLabel}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.composer}>
        <TextInput
          multiline
          onChangeText={(text) => {
            setBody(text);
            setPolishOriginal(null);
          }}
          placeholder="Write a message"
          style={styles.input}
          value={body}
        />
        <Pressable onPress={handleSend} style={styles.sendButton}>
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

function MessageBubble({
  currentUserId,
  message,
  onTranslate,
  translation,
  translationLanguage,
  userLanguage,
}: {
  currentUserId: string;
  message: ChatMessage;
  onTranslate: (message: ChatMessage, language: LanguageCode) => void;
  translation?: string;
  translationLanguage?: LanguageCode;
  userLanguage: LanguageCode;
}) {
  const isMine = message.senderId === currentUserId;
  const detectedLanguage = detectLanguage(message.body);
  const activeLanguage = translationLanguage ?? userLanguage;

  return (
    <View style={[styles.messageRow, isMine && styles.messageRowMine]}>
      <View style={[styles.bubble, isMine && styles.bubbleMine]}>
        <Text style={[styles.messageText, isMine && styles.messageTextMine]}>{message.body}</Text>
        {translation ? (
          <View style={isMine ? styles.translationBoxMine : styles.translationBox}>
            <Text style={isMine ? styles.translationTextMine : styles.translationText}>{translation}</Text>
          </View>
        ) : null}
        <Text style={[styles.messageMeta, isMine && styles.messageMetaMine]}>{timeAgo(message.createdAt)}</Text>
      </View>
      <View style={[styles.languageTools, isMine && styles.languageToolsMine]}>
        <View style={styles.detectedPill}>
          <Languages color={colors.primary} size={12} strokeWidth={2.5} />
          <Text style={styles.detectedText}>Detected: {getLanguageName(detectedLanguage)}</Text>
        </View>
        <View style={styles.translateRow}>
          {LANGUAGES.map((language) => (
            <Pressable
              key={language.code}
              onPress={() => onTranslate(message, language.code)}
              style={language.code === activeLanguage ? styles.translateChipActive : styles.translateChip}
            >
              <Text style={language.code === activeLanguage ? styles.translateChipTextActive : styles.translateChipText}>
                {language.nativeLabel}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  listingStrip: {
    backgroundColor: colors.card,
    borderBottomColor: colors.borderSoft,
    borderBottomWidth: 1,
    gap: 3,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  listingTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
  },
  sellerText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '400',
  },
  messageList: {
    gap: 10,
    padding: 16,
  },
  messageRow: {
    alignItems: 'flex-start',
  },
  messageRowMine: {
    alignItems: 'flex-end',
  },
  bubble: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSoft,
    borderRadius: radii.lg,
    borderWidth: 1,
    maxWidth: '82%',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  bubbleMine: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  messageText: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 21,
  },
  messageTextMine: {
    color: '#ffffff',
  },
  messageMeta: {
    color: colors.muted2,
    fontSize: 11,
    fontWeight: '700',
    marginTop: 5,
  },
  messageMetaMine: {
    color: colors.primarySoft,
  },
  composer: {
    alignItems: 'flex-end',
    backgroundColor: colors.card,
    borderTopColor: colors.borderSoft,
    borderTopWidth: 1,
    flexDirection: 'row',
    gap: 10,
    padding: 12,
  },
  detectedPill: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  detectedText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '700',
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.borderSoft,
    borderRadius: radii.lg,
    borderWidth: 1,
    color: colors.ink,
    flex: 1,
    fontSize: 15,
    maxHeight: 110,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  languageAction: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    flex: 1,
    paddingVertical: 8,
  },
  languageActionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  languageActionText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '600',
  },
  languageComposer: {
    backgroundColor: colors.card,
    borderTopColor: colors.borderSoft,
    borderTopWidth: 1,
    gap: 8,
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  languageComposerText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  languageComposerTitle: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  languageComposerTitleLeft: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  languageTools: {
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 6,
    maxWidth: '82%',
  },
  languageToolsMine: {
    alignItems: 'flex-end',
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 16,
  },
  sendText: {
    color: colors.card,
    fontSize: 15,
    fontWeight: '500',
  },
  undoPolishButton: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.full,
    flexDirection: 'row',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  undoPolishText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  translateChip: {
    borderColor: colors.border,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  translateChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    borderRadius: radii.full,
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  translateChipText: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '700',
  },
  translateChipTextActive: {
    color: colors.card,
    fontSize: 11,
    fontWeight: '700',
  },
  translateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  translationBox: {
    backgroundColor: colors.card,
    borderColor: colors.borderSoft,
    borderRadius: radii.md,
    borderWidth: 1,
    marginTop: 8,
    padding: 9,
  },
  translationBoxMine: {
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderColor: 'rgba(255,255,255,0.25)',
    borderRadius: radii.md,
    borderWidth: 1,
    marginTop: 8,
    padding: 9,
  },
  translationText: {
    color: colors.ink,
    fontSize: 13,
    lineHeight: 18,
  },
  translationTextMine: {
    color: colors.card,
    fontSize: 13,
    lineHeight: 18,
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    gap: 12,
    justifyContent: 'center',
    padding: 24,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '600',
  },
  emptyLink: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '500',
  },
});
