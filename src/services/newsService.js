import { API_CONFIG } from "../config/apiConfig";
import { apiGet, fetchWithRetry } from "./apiClient";

function buildNewsUrl({
    page = 1,
    pageSize = API_CONFIG.PAGE_SIZE,
    query = "",
} = {}) {
    const params = new URLSearchParams({
        apiKey: API_CONFIG.API_KEY,
        pageSize: String(pageSize),
        page: String(page),
        // /everything WAJIB minimal punya salah satu dari q/sources/domains,
        // jadi kalau user belum search apa-apa, pakai keyword default.
        q: query || API_CONFIG.DEFAULT_QUERY,
        language: API_CONFIG.DEFAULT_LANG,
        sortBy: "publishedAt",
    });

    return `${API_CONFIG.BASE_URL}/everything?${params.toString()}`;
}

/**
 * Normalisasi response mentah NewsAPI.org jadi shape internal yang stabil.
 * Kalau suatu saat ganti provider lagi, cukup ubah bagian ini,
 * hook & screen ga perlu berubah sama sekali.
 */
function mapArticle(raw, index) {
    return {
        // NewsAPI ga kasih id unik -> fallback dari url/index
        id: raw.url || `article-${index}-${raw.publishedAt || Date.now()}`,
        title: raw.title || "Tanpa judul",
        description: raw.description || "",
        content: raw.content || raw.description || "",
        imageUrl: raw.urlToImage || null, // NewsAPI pakai 'urlToImage', bukan 'image'
        sourceName: raw.source?.name || "Tidak diketahui",
        publishedAt: raw.publishedAt || null,
        url: raw.url || null,
    };
}

/**
 * Ambil daftar berita, dengan opsi retry (dipakai untuk initial load).
 */
export async function fetchNews({
    page = 1,
    pageSize,
    query,
    useRetry = false,
} = {}) {
    const url = buildNewsUrl({ page, pageSize, query });

    const data = useRetry ? await fetchWithRetry(url) : await apiGet(url);

    const articles = Array.isArray(data.articles) ? data.articles : [];

    return {
        articles: articles.map(mapArticle),
        totalResults: data.totalResults ?? articles.length, // NewsAPI pakai 'totalResults'
        page,
        hasMore: articles.length === (pageSize || API_CONFIG.PAGE_SIZE),
    };
}