import { salon } from "@/lib/salon";

export type GoogleRatings = {
  rating: number;
  reviewCount: number;
  live: boolean;
};

const fallbackRatings: GoogleRatings = {
  rating: salon.rating,
  reviewCount: salon.reviewCount,
  live: false,
};

type PlaceRating = {
  id?: string;
  displayName?: { text?: string };
  formattedAddress?: string;
  rating?: number;
  userRatingCount?: number;
};

function asRatings(place: PlaceRating | undefined): GoogleRatings | null {
  const rating = place?.rating;
  const reviewCount = place?.userRatingCount;
  if (typeof rating !== "number" || !Number.isFinite(rating) || rating < 0 || rating > 5) {
    return null;
  }
  if (typeof reviewCount !== "number" || !Number.isInteger(reviewCount) || reviewCount < 0) {
    return null;
  }
  return { rating: Number(rating.toFixed(1)), reviewCount, live: true };
}

function isSalonPlace(place: PlaceRating) {
  const name = place.displayName?.text ?? "";
  const address = place.formattedAddress ?? "";
  return /scissor room/i.test(name) && (/zirakpur/i.test(address) || /pooja plazzio/i.test(address));
}

async function placesFetch(url: string, key: string, init?: RequestInit) {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      ...(init?.headers ?? {}),
    },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) return null;
  return response.json();
}

async function ratingsFromPlaceId(placeId: string, key: string) {
  const data = (await placesFetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
    key,
    { headers: { "X-Goog-FieldMask": "id,displayName,formattedAddress,rating,userRatingCount" } },
  )) as PlaceRating | null;
  return asRatings(data ?? undefined);
}

async function ratingsFromSearch(key: string) {
  const data = (await placesFetch("https://places.googleapis.com/v1/places:searchText", key, {
    method: "POST",
    headers: {
      "X-Goog-FieldMask":
        "places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount",
    },
    body: JSON.stringify({
      textQuery: `${salon.name}, ${salon.address}`,
    }),
  })) as { places?: PlaceRating[] } | null;
  const place = data?.places?.find(isSalonPlace);
  return asRatings(place);
}

export async function getGoogleRatings(): Promise<GoogleRatings> {
  const key = process.env.GOOGLE_PLACES_API_KEY?.trim() ?? "";
  if (!key) return fallbackRatings;

  try {
    const placeId = process.env.GOOGLE_PLACE_ID?.trim() ?? "";
    const live = placeId ? await ratingsFromPlaceId(placeId, key) : await ratingsFromSearch(key);
    return live ?? fallbackRatings;
  } catch {
    return fallbackRatings;
  }
}
