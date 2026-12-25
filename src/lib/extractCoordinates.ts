type Coordinates = {
  latitude: number;
  longitude: number;
};

const GOOGLE_DOMAIN_REGEX = /^(?:(?:www|maps)\.)?google\.[a-z.]{2,}$/i;
const SHORT_MAPS_HOSTS = new Set(["maps.app.goo.gl", "goo.gl"]);

function isAllowedGoogleMapsHost(hostname: string): boolean {
  return (
    GOOGLE_DOMAIN_REGEX.test(hostname) ||
    SHORT_MAPS_HOSTS.has(hostname.toLowerCase())
  );
}

export function isShortGoogleMapsUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return SHORT_MAPS_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function extractCoordinates(url: string): Coordinates | null {
  try {
    const parsedUrl = new URL(url.trim());

    if (!isAllowedGoogleMapsHost(parsedUrl.hostname)) return null;

    // 1. Exact place pin: !3d<latitude>!4d<longitude>
    const pinMatch = parsedUrl.href.match(
      /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/,
    );

    // 2. Embed / pb format: !2d<longitude>!3d<latitude>
    const pbMatch = parsedUrl.href.match(
      /!2d(-?\d+(?:\.\d+)?)!3d(-?\d+(?:\.\d+)?)/,
    );

    // 3. Viewport center: @<latitude>,<longitude>
    const atMatch = parsedUrl.href.match(
      /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/,
    );

    // 4. Query parameters: q, query, ll, center, sll, destination, viewpoint
    const queryValue =
      parsedUrl.searchParams.get("q") ||
      parsedUrl.searchParams.get("query") ||
      parsedUrl.searchParams.get("ll") ||
      parsedUrl.searchParams.get("center") ||
      parsedUrl.searchParams.get("sll") ||
      parsedUrl.searchParams.get("destination") ||
      parsedUrl.searchParams.get("viewpoint");

    const queryMatch = queryValue?.match(
      /^\s*(?:loc:)?(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)(?:\s*\(.*\))?\s*$/,
    );

    let latitude: number;
    let longitude: number;

    if (pinMatch) {
      latitude = Number(pinMatch[1]);
      longitude = Number(pinMatch[2]);
    } else if (pbMatch) {
      longitude = Number(pbMatch[1]);
      latitude = Number(pbMatch[2]);
    } else if (atMatch) {
      latitude = Number(atMatch[1]);
      longitude = Number(atMatch[2]);
    } else if (queryMatch) {
      latitude = Number(queryMatch[1]);
      longitude = Number(queryMatch[2]);
    } else {
      return null;
    }

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      return null;
    }

    return { latitude, longitude };
  } catch {
    return null;
  }
}
