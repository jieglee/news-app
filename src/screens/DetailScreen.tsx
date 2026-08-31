import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import React, { useMemo } from 'react';
import { Image, Linking, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function DetailNewsScreen() {
    const { article: articleParam } = useLocalSearchParams();
    const article = useMemo(() => {
        try { return JSON.parse(articleParam as string); } catch { return null; }
    }, [articleParam]);

    const handleOpenOriginal = () => {
        if (article?.url) Linking.openURL(article.url);
    };

    if (!article) {
        return <SafeAreaView style={styles.container}><View style={styles.emptyBody}><Ionicons name="newspaper-outline" size={42} color="#ef765f" /><Text style={styles.title}>Berita tidak ditemukan.</Text></View></SafeAreaView>;
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>
                {article.imageUrl && <Image source={{ uri: article.imageUrl }} style={styles.image} />}
                <View style={styles.body}>
                    <View style={styles.storyLabel}><Text style={styles.storyLabelText}>BERITA HARI INI</Text></View>
                    <Text style={styles.title}>{article.title}</Text>
                    <View style={styles.metaRow}>
                        <View style={styles.sourceRow}><Ionicons name="sparkles-outline" size={15} color="#ef765f" /><Text style={styles.source}>{article.sourceName}</Text></View>
                        {article.publishedAt && <Text style={styles.date}>{formatDate(article.publishedAt)}</Text>}
                    </View>
                    <Text style={styles.contentText}>{article.content || article.description || 'Konten tidak tersedia.'}</Text>
                    {article.url && <TouchableOpacity style={styles.linkButton} onPress={handleOpenOriginal} activeOpacity={0.85}>
                        <Ionicons name="arrow-forward-circle-outline" size={20} color="#fff" />
                        <Text style={styles.linkButtonText}>Baca Selengkapnya di Sumber Asli</Text>
                    </TouchableOpacity>}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

function formatDate(isoString: string) {
    try { return new Date(isoString).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }); } catch { return ''; }
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff8ed' },
    content: { paddingBottom: 32 },
    image: { width: '100%', height: 270, backgroundColor: '#ffe2b8' },
    body: { padding: 20 },
    emptyBody: { flex: 1, padding: 20, justifyContent: 'center', alignItems: 'center' },
    storyLabel: { alignSelf: 'flex-start', backgroundColor: '#dff4e9', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 4, marginBottom: 12 },
    storyLabelText: { color: '#32866a', fontSize: 10, fontWeight: '800', letterSpacing: 0.6 },
    title: { fontSize: 26, lineHeight: 33, fontWeight: '800', color: '#3f2925', marginBottom: 12 },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 },
    sourceRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
    source: { fontSize: 13, fontWeight: '700', color: '#ef765f' },
    date: { fontSize: 13, color: '#a98d82' },
    contentText: { fontSize: 16, lineHeight: 27, color: '#634d45' },
    linkButton: { marginTop: 24, backgroundColor: '#ef765f', paddingVertical: 14, paddingHorizontal: 12, borderRadius: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 8 },
    linkButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
