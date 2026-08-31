import { API_CONFIG } from "../config/apiConfig";

export class ApiError extends Error {
	constructor(message, status) {
		super(message);
		this.name = "ApiError";
		this.status = status;
	}
}

export async function apiGet(url) {
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), API_CONFIG.TIMEOUT_MS);

	try {
		const response = await fetch(url, {
			method: "GET",
			signal: controller.signal,
		});

		if (!response.ok) {
			const payload = await response.json().catch(() => null);
			const message = payload?.message || `Permintaan gagal (${response.status}).`;
			throw new ApiError(message, response.status);
		}

		return await response.json();
	} catch (error) {
		if (error instanceof ApiError) throw error;
		if (error?.name === "AbortError") {
			throw new ApiError("Permintaan terlalu lama. Coba lagi ya.");
		}
		throw new ApiError("Tidak dapat terhubung ke server. Coba lagi ya.");
	} finally {
		clearTimeout(timeout);
	}
}

export async function fetchWithRetry(url, { attempts = 3 } = {}) {
	let lastError;

	for (let attempt = 1; attempt <= attempts; attempt += 1) {
		try {
			return await apiGet(url);
		} catch (error) {
			lastError = error;
			const isTransient = !error.status || error.status === 429 || error.status >= 500;
			if (!isTransient || attempt === attempts) throw error;
			await new Promise((resolve) => setTimeout(resolve, 300 * 2 ** (attempt - 1)));
		}
	}

	throw lastError;
}
