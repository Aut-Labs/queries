import addHours from "date-fns/addHours";
import { Readable } from "stream";

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // $& means the whole matched string
}

function replaceAll(str, find, replace) {
  return str.replace(new RegExp(escapeRegExp(find), "g"), replace);
}

function ipfsCIDToHttpUrl(url: string, nftStorageUrl: string) {
  if (!url) {
    return url;
  }
  if (!url.includes("https://"))
    return `${nftStorageUrl}/${replaceAll(url, "ipfs://", "")}`;
  return url;
}

export const addMetadataToCache = <T>(key: string, value: T) => {
  const now = addHours(new Date(), 2);
  const item = {
    value: value,
    expiry: now.getTime()
  };
  localStorage.setItem(key, JSON.stringify(item));
};

export const removeMetadataFromCache = (key: string): void => {
  const itemStr = localStorage.getItem(key);

  if (!itemStr) {
    return null;
  }

  localStorage.removeItem(key);
};

export const getMetadataFromCache = <T>(key: string): T => {
  const itemStr = localStorage.getItem(key);

  if (!itemStr) {
    return null;
  }

  const item = JSON.parse(itemStr);
  const now = new Date();

  if (now.getTime() > item.expiry) {
    localStorage.removeItem(key);
    return null;
  }
  return item.value;
};

export const fetchMetadata = async <T>(
  metadataURI: string,
  nftStorageUrl: string
): Promise<T | undefined> => {
  if (!metadataURI) return;
  let metadata: T | undefined = getMetadataFromCache<T>(metadataURI);

  if (!metadata) {
    try {
      const response = await fetch(
        ipfsCIDToHttpUrl(metadataURI, nftStorageUrl),
        {
          method: "GET"
          // headers: {
          //   "Content-Type": "application/json"
          // }
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      metadata = await response.json();
      addMetadataToCache<T>(metadataURI, metadata);
    } catch (error) {
      console.warn(error);
    }
  }
  return metadata;
};

function base64ToStream(base64String) {
  const buffer = Buffer.from(base64String, "base64");
  const readableStream = new Readable();
  readableStream.push(buffer);
  readableStream.push(null); // Indicates the end of the stream
  return readableStream;
}
