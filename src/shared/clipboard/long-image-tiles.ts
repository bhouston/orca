import type { ClipboardImageDimensions } from './clipboard-image'

/** A tall screenshot above this height:width ratio loses its text when scaled to one long edge. */
const LONG_IMAGE_TILE_ASPECT_RATIO = 3
/** Tiles may not shrink below this width, or their text stops being legible. */
const LONG_IMAGE_TILE_MIN_WIDTH_PX = 700
/** Lines cut at a tile seam still read once, because neighbours repeat this much of the image. */
const LONG_IMAGE_TILE_OVERLAP_PX = 100

export type LongImageTile = {
  height: number
  width: number
  /** Top-left corner in the source image. */
  x: number
  y: number
}

/**
 * O(1) tile count for admission checks before allocating tile geometry.
 * @numeric int
 * @requires Math.abs(height) <= 1000000 && Math.abs(width) <= 1000000 && Math.abs(maxEdge) <= 1000000
 * @ensures none: implies(width <= 0 || height <= 0, result === 0)
 * @ensures some: implies(width > 0 && height > 0, result >= 1)
 * @ensures one: implies(width > 0 && height > 0 && height <= width * 3, result === 1)
 */
export function longImageTileCount(
  { height, width }: ClipboardImageDimensions,
  maxEdge: number
): number {
  if (!Number.isFinite(width * height) || width <= 0 || height <= 0) {
    return 0
  }
  if (maxEdge <= 0 || height <= width * LONG_IMAGE_TILE_ASPECT_RATIO || height <= maxEdge) {
    return 1
  }
  const step = Math.max(1, maxEdge - LONG_IMAGE_TILE_OVERLAP_PX)
  return 1 + Math.ceil((height - maxEdge) / step)
}

/**
 * Split an image whose height far exceeds its width into overlapping vertical tiles that each fit
 * within `maxEdge`. Images at or under the aspect threshold come back as a single full-cover tile,
 * so callers scale those exactly as before.
 * @numeric int
 * @requires height <= 1000000 && width <= 1000000 && maxEdge <= 1000000 && height >= -1000000 && width >= -1000000
 * @ensures none: implies(width <= 0 || height <= 0, result.length === 0)
 * @ensures inside: result.every((tile) => tile.y >= 0 && tile.height >= 1 && tile.y + tile.height <= height && tile.width === width && tile.x === 0)
 */
export function longImageTiles(
  { height, width }: ClipboardImageDimensions,
  maxEdge: number
): LongImageTile[] {
  const whole = { x: 0, y: 0, height, width }
  if (!Number.isFinite(width * height) || width <= 0 || height <= 0 || maxEdge <= 0) {
    return width > 0 && height > 0 ? [whole] : []
  }
  if (height <= width * LONG_IMAGE_TILE_ASPECT_RATIO || height <= maxEdge) {
    return [whole]
  }
  const step = Math.max(1, maxEdge - LONG_IMAGE_TILE_OVERLAP_PX)
  const tiles: LongImageTile[] = []
  /**
   * @invariant tiles.length <= y
   * @invariant tiles.every((tile) => tile.y >= 0 && tile.height >= 1 && tile.y + tile.height <= height && tile.width === width && tile.x === 0)
   * @decreases height + step - y
   */
  for (let y = 0; y < height; y += step) {
    const tileHeight = Math.min(maxEdge, height - y)
    tiles.push({ x: 0, y, width, height: tileHeight })
    if (y + tileHeight >= height) {
      break
    }
  }
  return tiles
}

/**
 * A tile narrower than the legibility floor cannot be fixed by scaling, so the caller must say so.
 * @ensures result === (tile.width >= 700)
 */
export function longImageTileIsLegible(tile: ClipboardImageDimensions): boolean {
  return tile.width >= LONG_IMAGE_TILE_MIN_WIDTH_PX
}
