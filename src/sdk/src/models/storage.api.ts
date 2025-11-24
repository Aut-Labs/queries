
export const isValidUrl = (uri: string) => {
  let url = null as any;
  try {
    url = new URL(uri);
  } catch (_) {
    return false;
  }
  return (
    url.protocol === "ipfs:" ||
    url.protocol === "http:" ||
    url.protocol === "https:"
  );
};

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); // $& means the whole matched string
}

function replaceAll(str, find, replace) {
  return str.replace(new RegExp(escapeRegExp(find), "g"), replace);
}

export function httpUrlToIpfsCID(url: string) {
  if (!url) {
    return url;
  }
  if (url.includes("https://")) {
    const notHttpsUrl = `${replaceAll(url, "https://", "")}`;
    const [_, __, cid, name] = notHttpsUrl.split("/");
    if (name) {
      return `ipfs://${cid}/${name}`;
    }
    return `ipfs://${cid}`;
  }
  return url;
}
