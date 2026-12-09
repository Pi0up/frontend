import { getImageThumbForItem } from "@/helpers/utils";
import { ImageType, type Album, type Track } from "@/plugins/api/interfaces";

/**
 * Resolves the primary album cover thumbnail URL via Music Assistant's native image proxy.
 */
export function getAlbumCoverUrl(album: Album, size = 512): string {
  return getImageThumbForItem(album, ImageType.THUMB, size) ?? "";
}

/**
 * Resolves a dedicated DISCART image from the album or currently playing track when available.
 */
export function getAlbumDiscArtUrl(
  album: Album,
  currentTrack?: Track | null,
  size = 512,
): string {
  return (
    getImageThumbForItem(album, ImageType.DISCART, size) ??
    (currentTrack
      ? getImageThumbForItem(currentTrack, ImageType.DISCART, size)
      : undefined) ??
    ""
  );
}
