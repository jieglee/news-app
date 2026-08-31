// screens/DetailNewsScreen.jsx
// Terima 'article' dari route params (dikirim dari NewsScreen saat tap item).

import React, { useMemo } from 'react';
import {
    View,
    Text,
    Image,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    Linking,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';

export default function DetailNewsScreen() {
    const { article: articleParam } = useLocalSearchParams();

    // articleParam dikirim sebagai JSON string dari NewsScreen -> parse balik jadi object
    const article = useMemo(() => {
        try {
            return JSON.parse(articleParam as string);
        } catch {
            return null;
        }
    }, [articleParam]);

    const handleOpenOriginal = () => {
        if (article?.url) {
            Linking.openURL(article.url);
        }
    };

    if (!article) {
        return (
            <SafeAreaView style={styles.container}>
                <View style={styles.body}>
                    <Text style={styles.title}>Berita tidak ditemukan.</Text>
                </View>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                {article.imageUrl && (
                    <Image source={{ uri: article.imageUrl }} style={styles.image} />
                )}

                <View style={styles.body}>
                    <Text style={styles.title}>{article.title}</Text>

                    <View style={styles.metaRow}>
                        <Text style={styles.source}>{article.sourceName}</Text>
                        {article.publishedAt && (
                            <Text style={styles.date}>{formatDate(article.publishedAt)}</Text>
                        )}
                    </View>

                    <Text style={styles.contentText}>
                        {article.content || article.description || 'Konten tidak tersedia.'}
                    </Text>

                    {article.url && (
                        <TouchableOpacity style={styles.linkButton} onPress={handleOpenOriginal}>
                            <Text style={styles.linkButtonText}>Baca Selengkapnya di Sumber Asli</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function formatDate(isoString: string) {
    try {
        return new Date(isoString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    } catch {
        return '';
    }
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    content: { paddingBottom: 32 },
    image: { width: '100%', height: 220 },
    body: { padding: 16 },
    title: { fontSize: 20, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
    source: { fontSize: 13, fontWeight: '600', color: '#2563eb' },
    date: { fontSize: 13, color: '#94a3b8' },
    contentText: { fontSize: 15, lineHeight: 24, color: '#334155' },
    linkButton: {
        marginTop: 24,
        backgroundColor: '#2563eb',
        paddingVertical: 14,
        borderRadius: 10,
        alignItems: 'center',
    },
    linkButtonText: { color: '#fff', fontWeight: '600', fontSize: 14 },
});