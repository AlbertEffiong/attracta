const UNSPLASH_IDS = {
  "1539109136881-3be0616acf4b": 14622793,
  "1490481651871-ab68de25d43d": 6645066,
  "1529139574466-a303027c1d8b": 37263588,
  "1515886657613-9f3515b0c78f": 20610322,
  "1496747611176-843222e1e57c": 20610324,
  "1469334031218-e382a71b716b": 24778135,
  "1483985988355-763728e1935b": 35303003,
  "1524504388940-b1c1722653e1": 13471986,
  "1485462537746-965f33f7f6a7": 13471985,
  "1509631179647-0177331693ae": 30033725,
  "1558769132-cb1aea458c5e": 18656573,
  "1598032895397-b9472444bf93": 24860482,
  "1594633312681-425c7b97ccd1": 17746097,
  "1489987707025-afc232f7ea0f": 28649427,
  "1503342217505-b0a15ec3261c": 31465385,
  "1525507119028-ed4c629a60a3": 19563658,
  "1441986300917-64674bd600d8": 29423614,
  "1512436991641-6745cdb1723f": 35587808,
  "1532453288672-3a27e9be9efd": 26791853
};

const OLD_PEXELS_IDS = {
  6461151: 38506009,
  5830700: 37332553,
  6766380: 39641250
};

function pexelsUrl(id, width = 1600) {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;
}

export function refreshLegacyImageUrl(url) {
  const value = String(url || "");
  if (!value) return url;

  const width = Number(value.match(/[?&]w=(\d+)/)?.[1]) || 1600;

  const unsplash = value.match(
    /images\.unsplash\.com\/photo-([0-9]+-[0-9a-z]+)/i
  );
  if (unsplash && UNSPLASH_IDS[unsplash[1]]) {
    return pexelsUrl(UNSPLASH_IDS[unsplash[1]], width);
  }

  const pexels = value.match(/images\.pexels\.com\/photos\/(\d+)\//i);
  if (pexels && OLD_PEXELS_IDS[pexels[1]]) {
    return pexelsUrl(OLD_PEXELS_IDS[pexels[1]], width);
  }

  return url;
}

export function refreshLegacyProduct(product) {
  if (!product || typeof product !== "object") return product;

  let changed = false;

  const images = Array.isArray(product.images)
    ? product.images.map((url) => {
        const next = refreshLegacyImageUrl(url);
        if (next !== url) changed = true;
        return next;
      })
    : product.images;

  const image = product.image
    ? refreshLegacyImageUrl(product.image)
    : product.image;

  if (image !== product.image) changed = true;

  return changed ? { ...product, images, image } : product;
}
