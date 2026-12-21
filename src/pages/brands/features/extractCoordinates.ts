
type Coordinates = {
  latitude: number;
  longitude: number;
};

export function extractCoordinates(url: string): Coordinates | null {
  try {
    const parsedUrl = new URL(url);

    const allowedHosts = [
      "google.com",
      "www.google.com",
      "maps.google.com",
      "maps.app.goo.gl",
      "goo.gl",
    ];

    const isGoogleMaps = allowedHosts.some(
      (host) =>
        parsedUrl.hostname === host ||
        parsedUrl.hostname.endsWith(`.${host}`)
    );

    if (!isGoogleMaps) return null;

    // 1. Extract from @latitude,longitude
    const atMatch = parsedUrl.pathname.match(
      /@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/
    );

    // 2. Extract from !3dlatitude!4dlongitude
    const dataMatch = parsedUrl.href.match(
      /!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/
    );

    // 3. Extract from query parameters
    const queryValue =
      parsedUrl.searchParams.get("q") ||
      parsedUrl.searchParams.get("query") ||
      parsedUrl.searchParams.get("ll") ||
      parsedUrl.searchParams.get("center");

    const queryMatch = queryValue?.match(
      /^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/
    );

    const match = atMatch || dataMatch || queryMatch;

    if (!match) return null;

    const latitude = Number(match[1]);
    const longitude = Number(match[2]);

    if (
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
