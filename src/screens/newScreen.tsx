// screens/NewsScreen.jsx
// UI doang. Semua logic fetch/state ada di hooks/useNews.js.

import React, { useCallback } from 'react';
import {
    View,
    Text,
    Image,
    FlatList,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator,
    StyleSheet,
    SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useNews } from '../hooks/useNews';

export default function NewsScreen() {
    const router = useRouter();
    const {
        articles,
        loading,
        loadingMore,
        refreshing,
        error,
        loadMore,
        refresh,
        retry,
    } = useNews();

    const handleOpenDetail = useCallback(
        (article: any) => {
            // Expo Router cuma nerima params berupa string -> object di-JSON-stringify dulu
            router.push({
                pathname: '/detail',
                params: { article: JSON.stringify(article) },
            });
        },
        [router]
    );

    const renderItem = useCallback(
        ({ item }: { item: any }) => (
            <TouchableOpacity style={styles.card} onPress={() => handleOpenDetail(item)}>
                {item.imageUrl ? (
                    <Image source={{ uri: item.imageUrl }} style={styles.thumbnail} />
                ) : (
                    <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
                        <Text style={styles.placeholderText}>No Image</Text>
                    </View>
                )}
                <View style={styles.cardBody}>
                    <Text style={styles.title} numberOfLines={2}>
                        {item.title}
                    </Text>
                    <Text style={styles.source}>{item.sourceName}</Text>
                </View>
            </TouchableOpacity>
        ),
        [handleOpenDetail]
    );

    // --- Loading pertama kali (belum ada data sama sekali) ---
    if (loading && articles.length === 0) {
        return (
            <SafeAreaView style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#2563eb" />
                <Text style={styles.loadingText}>Memuat berita...</Text>
            </SafeAreaView>
        );
    }

    // --- Error saat belum ada data sama sekali ---
    if (error && articles.length === 0) {
        return (
            <SafeAreaView style={styles.centerContainer}>
                <Text style={styles.errorTitle}>Gagal memuat berita</Text>
                <Text style={styles.errorMessage}>{error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={retry}>
                    <Text style={styles.retryButtonText}>Coba Lagi</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <FlatList
                data={articles}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={['#2563eb']} />
                }
                onEndReached={loadMore}
                onEndReachedThreshold={0.5} // trigger sebelum bener2 mentok bawah
                ListFooterComponent={() => {
                    if (loadingMore) {
                        return (
                            <View style={styles.footerLoading}>
                                <ActivityIndicator size="small" color="#2563eb" />
                            </View>
                        );
                    }
                    // Error terjadi saat load-more (bukan initial) -> tombol retry kecil di footer
                    if (error && articles.length > 0) {
                        return (
                            <View style={styles.footerError}>
                                <Text style={styles.footerErrorText}>{error}</Text>
                                <TouchableOpacity style={styles.retryButtonSmall} onPress={retry}>
                                    <Text style={styles.retryButtonText}>Coba Lagi</Text>
                                </TouchableOpacity>
                            </View>
                        );
                    }
                    return null;
                }}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8fafc' },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        backgroundColor: '#f8fafc',
    },
    loadingText: { marginTop: 12, color: '#64748b' },
    errorTitle: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
    errorMessage: { textAlign: 'center', color: '#64748b', marginBottom: 16 },
    retryButton: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 8,
    },
    retryButtonSmall: {
        backgroundColor: '#2563eb',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        marginTop: 8,
    },
    retryButtonText: { color: '#fff', fontWeight: '600' },
    listContent: { padding: 12 },
    card: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        overflow: 'hidden',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.06,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
    },
    thumbnail: { width: 100, height: 100 },
    thumbnailPlaceholder: {
        backgroundColor: '#e2e8f0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: { color: '#94a3b8', fontSize: 12 },
    cardBody: { flex: 1, padding: 10, justifyContent: 'center' },
    title: { fontSize: 14, fontWeight: '600', color: '#0f172a', marginBottom: 6 },
    source: { fontSize: 12, color: '#64748b' },
    footerLoading: { paddingVertical: 20 },
    footerError: { paddingVertical: 16, alignItems: 'center' },
    footerErrorText: { color: '#dc2626', fontSize: 13, textAlign: 'center', marginBottom: 4 },
});