import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import {
    ActivityIndicator,
    FlatList,
    Image,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useNews } from '../hooks/useNews';

export default function NewsScreen() {
    const router = useRouter();
    const { articles, loading, loadingMore, refreshing, error, loadMore, refresh, retry } = useNews();

    const handleOpenDetail = useCallback((article: any) => {
        router.push({ pathname: '/detail', params: { article: JSON.stringify(article) } });
    }, [router]);

    const renderItem = useCallback(({ item }: { item: any }) => (
        <TouchableOpacity style={styles.card} onPress={() => handleOpenDetail(item)} activeOpacity={0.85}>
            {item.imageUrl ? (
                <Image source={{ uri: item.imageUrl }} style={styles.thumbnail} />
            ) : (
                <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
                    <Ionicons name="image-outline" size={30} color="#f28c72" />
                </View>
            )}
            <View style={styles.cardBody}>
                <View style={styles.storyLabel}><Text style={styles.storyLabelText}>BERITA HARI INI</Text></View>
                <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
                <View style={styles.sourceRow}>
                    <Ionicons name="sparkles-outline" size={14} color="#ef765f" />
                    <Text style={styles.source}>{item.sourceName}</Text>
                </View>
            </View>
        </TouchableOpacity>
    ), [handleOpenDetail]);

    if (loading && articles.length === 0) {
        return (
            <SafeAreaView style={styles.centerContainer}>
                <View style={styles.loadingIcon}><Ionicons name="newspaper-outline" size={30} color="#ef765f" /></View>
                <ActivityIndicator size="small" color="#ef765f" />
                <Text style={styles.loadingText}>Memuat berita...</Text>
            </SafeAreaView>
        );
    }

    if (error && articles.length === 0) {
        return (
            <SafeAreaView style={styles.centerContainer}>
                <View style={styles.loadingIcon}><Ionicons name="sunny-outline" size={30} color="#ef765f" /></View>
                <Text style={styles.errorTitle}>Yah, belum berhasil</Text>
                <Text style={styles.errorMessage}>{error}</Text>
                <TouchableOpacity style={styles.retryButton} onPress={retry}><Text style={styles.retryButtonText}>Coba Lagi</Text></TouchableOpacity>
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
                ListHeaderComponent={
                    <View style={styles.hero}>
                        <View style={styles.heroCopy}>
                            <Text style={styles.eyebrow}>KABAR TERBARU</Text>
                            <Text style={styles.heroTitle}>Hai, pembaca!</Text>
                            <Text style={styles.heroSubtitle}>Temukan cerita seru untuk menemani harimu.</Text>
                        </View>
                        <View style={styles.heroIcon}><Ionicons name="sunny" size={32} color="#fff8e7" /></View>
                    </View>
                }
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={['#ef765f']} />}
                onEndReached={loadMore}
                onEndReachedThreshold={0.5}
                ListFooterComponent={() => {
                    if (loadingMore) return <View style={styles.footerLoading}><ActivityIndicator size="small" color="#ef765f" /></View>;
                    if (error && articles.length > 0) return <View style={styles.footerError}><Text style={styles.footerErrorText}>{error}</Text><TouchableOpacity style={styles.retryButtonSmall} onPress={retry}><Text style={styles.retryButtonText}>Coba Lagi</Text></TouchableOpacity></View>;
                    return null;
                }}
            />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff8ed' },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, backgroundColor: '#fff8ed' },
    loadingIcon: { width: 68, height: 68, borderRadius: 34, backgroundColor: '#ffe2b8', justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    loadingText: { marginTop: 10, color: '#866b61', fontSize: 15 },
    errorTitle: { fontSize: 20, fontWeight: '800', color: '#3f2925', marginBottom: 8 },
    errorMessage: { textAlign: 'center', color: '#866b61', marginBottom: 16 },
    retryButton: { backgroundColor: '#ef765f', paddingHorizontal: 24, paddingVertical: 12, borderRadius: 12 },
    retryButtonSmall: { backgroundColor: '#ef765f', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, marginTop: 8 },
    retryButtonText: { color: '#fff', fontWeight: '700' },
    listContent: { padding: 16, paddingBottom: 32 },
    hero: { backgroundColor: '#f7b955', borderRadius: 24, padding: 20, marginBottom: 18, flexDirection: 'row', alignItems: 'center', overflow: 'hidden' },
    heroCopy: { flex: 1, paddingRight: 12 },
    eyebrow: { color: '#7d4b23', fontSize: 11, fontWeight: '800', letterSpacing: 1 },
    heroTitle: { color: '#3f2925', fontSize: 28, fontWeight: '800', marginTop: 5 },
    heroSubtitle: { color: '#6f4a32', fontSize: 14, lineHeight: 20, marginTop: 5 },
    heroIcon: { width: 62, height: 62, borderRadius: 31, backgroundColor: '#ef765f', justifyContent: 'center', alignItems: 'center' },
    card: { backgroundColor: '#fff', borderRadius: 20, marginBottom: 16, overflow: 'hidden', elevation: 3, shadowColor: '#b46a4f', shadowOpacity: 0.12, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
    thumbnail: { width: '100%', height: 180 },
    thumbnailPlaceholder: { backgroundColor: '#ffe2b8', justifyContent: 'center', alignItems: 'center' },
    cardBody: { padding: 16 },
    storyLabel: { alignSelf: 'flex-start', backgroundColor: '#dff4e9', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, marginBottom: 8 },
    storyLabelText: { color: '#32866a', fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
    title: { fontSize: 18, lineHeight: 24, fontWeight: '800', color: '#3f2925', marginBottom: 12 },
    sourceRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    source: { fontSize: 13, color: '#866b61', fontWeight: '600' },
    footerLoading: { paddingVertical: 20 },
    footerError: { paddingVertical: 16, alignItems: 'center' },
    footerErrorText: { color: '#d95d4a', fontSize: 13, textAlign: 'center', marginBottom: 4 },
});
