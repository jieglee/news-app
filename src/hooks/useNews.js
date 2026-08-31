import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError } from "../services/apiclient.js";
import { fetchNews } from "../services/newsService";

export function useNews({ query = "" } = {}) {
    const [articles, setArticles] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const [loading, setLoading] = useState(false); // loading awal (first fetch)
    const [loadingMore, setLoadingMore] = useState(false); // loading infinite scroll
    const [refreshing, setRefreshing] = useState(false); // loading pull-to-refresh
    const [error, setError] = useState(null);

    const isFetchingRef = useRef(false);

    const loadInitial = useCallback(async () => {
        if (isFetchingRef.current) return;
        isFetchingRef.current = true;

        setLoading(true);
        setError(null);

        try {
            const result = await fetchNews({ page: 1, query, useRetry: true });
            setArticles(result.articles);
            setPage(1);
            setHasMore(result.hasMore);
        } catch (err) {
            setError(toErrorMessage(err));
        } finally {
            setLoading(false);
            isFetchingRef.current = false;
        }
    }, [query]);

    const loadMore = useCallback(async () => {
        if (isFetchingRef.current || !hasMore || loading || refreshing) return;
        isFetchingRef.current = true;

        setLoadingMore(true);
        setError(null);

        try {
            const nextPage = page + 1;
            const result = await fetchNews({ page: nextPage, query });

            setArticles((prev) => {
                const existingIds = new Set(prev.map((a) => a.id));
                const newOnes = result.articles.filter((a) => !existingIds.has(a.id));
                return [...prev, ...newOnes];
            });
            setPage(nextPage);
            setHasMore(result.hasMore);
        } catch (err) {
            setError(toErrorMessage(err));
        } finally {
            setLoadingMore(false);
            isFetchingRef.current = false;
        }
    }, [page, hasMore, loading, refreshing, query]);

    const refresh = useCallback(async () => {
        if (isFetchingRef.current) return;
        isFetchingRef.current = true;

        setRefreshing(true);
        setError(null);

        try {
            const result = await fetchNews({ page: 1, query });
            setArticles(result.articles);
            setPage(1);
            setHasMore(result.hasMore);
        } catch (err) {
            setError(toErrorMessage(err));
        } finally {
            setRefreshing(false);
            isFetchingRef.current = false;
        }
    }, [query]);

    const retry = useCallback(() => {
        if (articles.length === 0) {
            loadInitial();
        } else {
            isFetchingRef.current = false;
            loadMore();
        }
    }, [articles.length, loadInitial, loadMore]);

    useEffect(() => {
        loadInitial();
    }, [query]);

    return {
        articles,
        page,
        hasMore,
        loading,
        loadingMore,
        refreshing,
        error,
        loadMore,
        refresh,
        retry,
    };
}

function toErrorMessage(err) {
    if (err instanceof ApiError) return err.message;
    return "Terjadi kesalahan tak terduga. Coba lagi ya.";
}