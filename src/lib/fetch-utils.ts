export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const retryFetch = async (url: string, options: RequestInit, retries = 3, backoff = 1000) => {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response;
  } catch (error) {
    if (retries > 0) {
      await delay(backoff);
      return retryFetch(url, options, retries - 1, backoff * 2);
    }
    throw error;
  }
};