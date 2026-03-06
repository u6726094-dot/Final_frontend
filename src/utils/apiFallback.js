export async function fetchApiWithFallback(apiUrl, paths, options) {
  let lastResponse;
  for (const path of paths) {
    lastResponse = await fetch(`${apiUrl}${path}`, options);
    if (lastResponse.status !== 404) {
      return lastResponse;
    }
  }
  return lastResponse;
}
