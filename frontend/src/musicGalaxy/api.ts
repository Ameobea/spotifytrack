import { API_BASE_URL } from 'src/conf';
import { delay, retryRequest } from 'src/util2';

export const getArtistDataByInternalIDs = (internalIDs: number[]): Promise<(string | null)[]> =>
  retryRequest(() =>
    fetch(`${API_BASE_URL}/map_artist_data_by_internal_ids`, {
      method: 'POST',
      body: JSON.stringify(internalIDs),
    })
  ).then(async (res) => {
    if (!res.ok) {
      throw await res.text();
    }

    return res.json();
  });

export const getArtistRelationshipsByInternalIDs = (internalIDs: number[]): Promise<ArrayBuffer> =>
  retryRequest(() =>
    fetch(`${API_BASE_URL}/map_artist_relationships_by_internal_ids?rev=ily`, {
      method: 'POST',
      body: JSON.stringify(internalIDs),
    })
  ).then(async (res) => {
    if (!res.ok) {
      throw await res.text();
    }

    return res.arrayBuffer();
  });

const CDN_BASE_URL = API_BASE_URL.replace('spotifytrack.net', 'spotifytrack.b-cdn.net');
const CDN_ATTEMPTS = 3;

// Intermediate failures log via `console.warn` since `console.error` is forwarded to Sentry
const fetchArrayBufferWithCdnFallback = async (
  path: string,
  attempts = 20
): Promise<ArrayBuffer> => {
  for (let i = 0; ; i++) {
    const url = `${i < CDN_ATTEMPTS ? CDN_BASE_URL : API_BASE_URL}${path}`;
    try {
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`${res.status} ${res.statusText}: ${await res.text()}`);
      }
      return await res.arrayBuffer();
    } catch (err) {
      if (i === attempts - 1) {
        throw new Error(`Failed to fetch ${path} after ${attempts} attempts: ${err}`);
      }
      console.warn(`Failed to fetch ${url}, attempt=${i + 1}`, err);
      await delay(1000);
    }
  }
};

export const getArtistRelationshipsChunk = (chunkIx: number, chunkSize: number) =>
  fetchArrayBufferWithCdnFallback(
    `/map_artist_relationships_chunk?chunk_ix=${chunkIx}&chunk_size=${chunkSize}&rev=ily`
  );

export const fetchPackedArtistPositions = () =>
  fetchArrayBufferWithCdnFallback('/packed_3d_artist_coords?rev=ily');

export const getPreviewURLsByInternalID = (internalID: number): Promise<string[] | null> =>
  retryRequest(() => fetch(`${API_BASE_URL}/get_preview_urls_by_internal_id/${internalID}`)).then(
    async (res) => {
      if (!res.ok) {
        throw await res.text();
      }

      return res.json();
    }
  );

export const getAllTopArtistInternalIDsForUser = (userID: string): Promise<number[]> =>
  retryRequest(() => fetch(`${API_BASE_URL}/top_artists_internal_ids_for_user/${userID}`)).then(
    async (res) => {
      if (!res.ok) {
        throw await res.text();
      }

      return res.json();
    }
  );
