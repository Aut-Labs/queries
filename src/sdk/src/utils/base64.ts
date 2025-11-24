export const isBase64 = (str: string) => {
  if (str === "" || str.trim() === "") {
    return false;
  }
  try {
    return btoa(atob(str)) === str;
  } catch (err) {
    return false;
  }
};

export function base64toFile(dataurl: string, filename: string) {
  if (!dataurl) {
    throw new Error("No content was provided");
  }
  const [metadata, base64] = dataurl.split(",");
  if (metadata) {
    const mime = metadata.match(/:(.*?);/)[1];

    if (!isBase64(base64)) {
      throw new Error("Content provided is not of base64");
    }
    const bstr = atob(base64);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);

    // eslint-disable-next-line no-plusplus
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }

    return new File([u8arr], filename, { type: mime });
  }
}
