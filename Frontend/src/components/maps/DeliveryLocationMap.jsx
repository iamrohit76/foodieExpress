import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Crosshair, LoaderCircle, Search } from "lucide-react";

let geocoderQueue = Promise.resolve();
let lastGeocoderRequestAt = 0;

const requestGeocoder = (url, requestId, latestRequestId) => {
  const request = geocoderQueue.then(async () => {
    if (requestId !== latestRequestId.current) return null;

    const wait = Math.max(0, 1100 - (Date.now() - lastGeocoderRequestAt));
    if (wait) {
      await new Promise((resolve) => window.setTimeout(resolve, wait));
    }

    if (requestId !== latestRequestId.current) return null;
    lastGeocoderRequestAt = Date.now();

    const response = await fetch(url, {
      headers: { "Accept-Language": "en" },
    });
    if (!response.ok) {
      throw new Error("Location search is temporarily unavailable.");
    }
    return response.json();
  });

  geocoderQueue = request.catch(() => undefined);
  return request;
};

const getAddressDetails = (address = {}) => ({
  address: "",
  area:
    address.suburb ||
    address.neighbourhood ||
    address.quarter ||
    address.village ||
    address.hamlet ||
    "",
  city:
    address.city ||
    address.town ||
    address.municipality ||
    address.village ||
    address.county ||
    "",
  state: address.state || "",
  pincode: (address.postcode || "").match(/\d{6}/)?.[0] || "",
});

function DeliveryLocationMap({
  location,
  onLocationChange,
  readOnly = false,
  height = 400,
}) {
  const mapElementRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onLocationChangeRef = useRef(onLocationChange);
  const readOnlyRef = useRef(readOnly);
  const latestRequestIdRef = useRef(0);
  const lastSelectedCoordinatesRef = useRef(null);
  const [query, setQuery] = useState("");
  const [mapLoaded, setMapLoaded] = useState(false);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    onLocationChangeRef.current = onLocationChange;
    readOnlyRef.current = readOnly;
  }, [onLocationChange, readOnly]);

  useEffect(() => {
    if (!mapElementRef.current || mapRef.current) return undefined;

    const map = L.map(mapElementRef.current, {
      scrollWheelZoom: true,
    }).setView([20.5937, 78.9629], 5);
    const tiles = L.tileLayer(
      "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }
    ).addTo(map);
    tiles.once("load", () => setMapLoaded(true));
    tiles.on("tileerror", () =>
      setError("Map tiles could not be loaded. Please check your connection.")
    );

    const selectCoordinates = (lat, lng) => {
      if (readOnlyRef.current) return;

      const coordinates = { lat, lng };
      lastSelectedCoordinatesRef.current = coordinates;
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng], {
          draggable: true,
          icon: L.divIcon({
            className: "delivery-location-marker",
            html: '<span class="delivery-location-marker__dot"></span>',
            iconSize: [28, 38],
            iconAnchor: [14, 36],
          }),
        }).addTo(map);
        markerRef.current.on("dragend", () => {
          const point = markerRef.current.getLatLng();
          selectCoordinates(point.lat, point.lng);
        });
      }

      onLocationChangeRef.current?.(coordinates);
      setError("");

      const requestId = ++latestRequestIdRef.current;
      setBusy("reverse");
      const reverseUrl = new URL("https://nominatim.openstreetmap.org/reverse");
      reverseUrl.search = new URLSearchParams({
        format: "jsonv2",
        addressdetails: "1",
        lat: String(lat),
        lon: String(lng),
      }).toString();

      requestGeocoder(
        reverseUrl.toString(),
        requestId,
        latestRequestIdRef
      )
        .then((result) => {
          if (!result || requestId !== latestRequestIdRef.current) return;
          if (!result.display_name) {
            throw new Error("No address was found for this location.");
          }
          onLocationChangeRef.current?.({
            ...coordinates,
            ...getAddressDetails(result.address),
            address: result.display_name,
          });
        })
        .catch((lookupError) => {
          if (requestId === latestRequestIdRef.current) {
            setError(lookupError.message || "Unable to find this address.");
          }
        })
        .finally(() => {
          if (requestId === latestRequestIdRef.current) setBusy("");
        });
    };

    map.on("click", (event) => {
      selectCoordinates(event.latlng.lat, event.latlng.lng);
    });
    mapRef.current = map;
    map._selectDeliveryCoordinates = selectCoordinates;

    return () => {
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
      lastSelectedCoordinatesRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const lat = Number(location?.lat);
    const lng = Number(location?.lng);
    if (!map || !Number.isFinite(lat) || !Number.isFinite(lng)) {
      return;
    }

    const previous = lastSelectedCoordinatesRef.current;
    if (previous?.lat === lat && previous?.lng === lng) return;

    lastSelectedCoordinatesRef.current = { lat, lng };
    if (markerRef.current) {
      markerRef.current.setLatLng([lat, lng]);
    } else {
      markerRef.current = L.marker([lat, lng], {
        draggable: !readOnly,
        icon: L.divIcon({
          className: "delivery-location-marker",
          html: '<span class="delivery-location-marker__dot"></span>',
          iconSize: [28, 38],
          iconAnchor: [14, 36],
        }),
      }).addTo(map);
      if (!readOnly) {
        markerRef.current.on("dragend", () => {
          const point = markerRef.current.getLatLng();
          mapRef.current?._selectDeliveryCoordinates?.(
            point.lat,
            point.lng
          );
        });
      }
    }
    markerRef.current.dragging?.[readOnly ? "disable" : "enable"]();
    map.setView([lat, lng], Math.max(map.getZoom(), 15));
  }, [location?.lat, location?.lng, readOnly]);

  const handleSearch = async () => {
    const searchTerm = query.trim();
    if (!searchTerm) return;

    const requestId = ++latestRequestIdRef.current;
    setBusy("search");
    setError("");
    try {
      const searchUrl = new URL("https://nominatim.openstreetmap.org/search");
      searchUrl.search = new URLSearchParams({
        format: "jsonv2",
        addressdetails: "1",
        limit: "1",
        q: searchTerm,
      }).toString();
      const results = await requestGeocoder(
        searchUrl.toString(),
        requestId,
        latestRequestIdRef
      );
      if (!results || requestId !== latestRequestIdRef.current) return;

      const result = results[0];
      if (!result) {
        throw new Error("No matching address found. Try a nearby street or area.");
      }

      const lat = Number(result.lat);
      const lng = Number(result.lon);
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lng) ||
        lat < -90 ||
        lat > 90 ||
        lng < -180 ||
        lng > 180
      ) {
        throw new Error("The selected search result has invalid coordinates.");
      }
      const locationDetails = {
        lat,
        lng,
        ...getAddressDetails(result.address),
        address: result.display_name || "",
      };
      lastSelectedCoordinatesRef.current = { lat, lng };
      mapRef.current?.setView([lat, lng], 16);
      if (markerRef.current) {
        markerRef.current.setLatLng([lat, lng]);
      } else {
        markerRef.current = L.marker([lat, lng], {
          draggable: !readOnlyRef.current,
          icon: L.divIcon({
            className: "delivery-location-marker",
            html: '<span class="delivery-location-marker__dot"></span>',
            iconSize: [28, 38],
            iconAnchor: [14, 36],
          }),
        }).addTo(mapRef.current);
        markerRef.current.on("dragend", () => {
          const point = markerRef.current.getLatLng();
          mapRef.current?._selectDeliveryCoordinates?.(point.lat, point.lng);
        });
      }
      onLocationChangeRef.current?.(locationDetails);
    } catch (searchError) {
      if (requestId === latestRequestIdRef.current) {
        setError(searchError.message || "Unable to search for this address.");
      }
    } finally {
      if (requestId === latestRequestIdRef.current) setBusy("");
    }
  };

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation is not supported in this browser.");
      return;
    }

    setError("");
    setBusy("location");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;
        mapRef.current?._selectDeliveryCoordinates?.(lat, lng);
        mapRef.current?.setView([lat, lng], 16);
      },
      (locationError) => {
        setBusy("");
        setError(
          locationError.code === 1
            ? "Location permission was denied. Search or select a point on the map instead."
            : "Unable to retrieve your current location. Please try again."
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  return (
    <section className="space-y-3">
      {!readOnly && (
        <>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div role="search" className="flex min-w-0 flex-1 gap-2">
              <label className="sr-only" htmlFor="delivery-location-search">
                Search address, street, area, or PIN code
              </label>
              <div className="relative min-w-0 flex-1">
                <Search
                  size={18}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="delivery-location-search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search address, street, area, or PIN code"
                  maxLength={160}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      handleSearch();
                    }
                  }}
                  className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                />
              </div>
              <button
                type="button"
                onClick={handleSearch}
                disabled={Boolean(busy) || !query.trim()}
                className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-orange-500 px-4 py-3 font-semibold text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {busy === "search" ? (
                  <LoaderCircle size={17} className="animate-spin" />
                ) : (
                  <Search size={17} />
                )}
                Search
              </button>
            </div>

            <button
              type="button"
              onClick={handleCurrentLocation}
              disabled={Boolean(busy)}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 font-semibold text-orange-700 hover:bg-orange-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy === "location" ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Crosshair size={17} />
              )}
              Use Current Location
            </button>
          </div>
          <p className="text-xs text-gray-500">
            Search powered by OpenStreetMap Nominatim. Click the map or drag the
            marker to fine-tune your delivery point.
          </p>
        </>
      )}

      <div className="relative isolate z-0 overflow-hidden rounded-xl border border-gray-200">
        <div
          ref={mapElementRef}
          style={{ height }}
          className="w-full bg-gray-100"
          role="application"
          aria-label="Map for delivery location"
        />
        {!mapLoaded && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-gray-50/80 text-sm font-medium text-gray-500">
            Loading map…
          </div>
        )}
      </div>
      {busy === "reverse" && !readOnly && (
        <p className="text-sm text-gray-500">Finding the selected address…</p>
      )}
      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}
      <p className="text-right text-xs text-gray-400">
        Map data © OpenStreetMap contributors
      </p>
    </section>
  );
}

export default DeliveryLocationMap;
