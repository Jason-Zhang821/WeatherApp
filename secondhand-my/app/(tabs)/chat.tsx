import { Link } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthRequired } from '../../components/ui/AuthRequired';
import { colors, radii } from '../../constants/theme';
import { timeAgo } from '../../lib/helpers';
import { useAuthStore } from '../../stores/authStore';
import { useChatStore } from '../../stores/chatStore';
import type { ChatThread } from '../../types';

export default function ChatScreen() {
  const user = useAuthStore((state) => state.user);
  const threads = useChatStore((state) => state.threads);

  if (!user) {
    return (
      <AuthRequired
        message="Log in to keep conversations connected to your seller profile."
        title="Chats are private"
      />
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        contentContainerStyle={styles.listContent}
        data={threads}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No conversations yet</Text>
            <Text style={styles.emptyText}>Message a seller from a listing to start a chat.</Text>
          </View>
        }
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <ThreadRow thread={item} />}
      />
    </View>
  );
}

function ThreadRow({ thread }: { thread: ChatThread }) {
  const sellerName = thread.sellerName || thread.buyerName || 'Seller';
  const listingTitle = thread.listingTitle || 'Listing';
  const lastMessage = thread.lastMessage || 'No messages yet';

  return (
    <Link asChild href={`/chat/${thread.id}`}>
      <Pressable style={styles.thread}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{sellerName[0]}</Text>
        </View>
        <View style={styles.threadBody}>
          <View style={styles.threadHeader}>
            <Text style={styles.name}>{sellerName}</Text>
            <Text style={styles.time}>{timeAgo(thread.updatedAt)}</Text>
          </View>
          <Text numberOfLines={1} style={styles.title}>
            {listingTitle}
          </Text>
          <Text numberOfLines={1} style={styles.message}>
            {lastMessage}
          </Text>
        </View>
        {thread.unreadCount > 0 ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{thread.unreadCount}</Text>
          </View>
        ) : null}
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingTop: 16,
  },
  thread: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderBottomColor: colors.borderSoft,
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 14,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.full,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  avatarText: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '600',
  },
  threadBody: {
    flex: 1,
    gap: 3,
  },
  threadHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  name: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
  },
  time: {
    color: colors.muted2,
    fontSize: 12,
    fontWeight: '400',
  },
  title: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '500',
  },
  message: {
    color: colors.muted,
    fontSize: 14,
  },
  badge: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 10,
    minWidth: 20,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    color: colors.card,
    fontSize: 12,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    gap: 6,
    padding: 32,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '600',
  },
  emptyText: {
    color: colors.muted,
    fontSize: 14,
    textAlign: 'center',
  },
});
