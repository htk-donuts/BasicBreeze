interface AuthEntry {
  domain: string;
  username: string;
  password: string;
}

/**
 * 登録ドメインが「ホスト名＋TLD」の形（ドットを含む）か localhost の場合のみ、
 * サブドメインにマッチさせる。TLD のみ（例: "com"）や 1 ラベルだけの登録で
 * 全サイトに認証情報が送られないようにする。
 */
function matchesDomain(urlHostname: string, urlPort: string, entryDomain: string): boolean {
  const colonIndex = entryDomain.indexOf(":");
  if (colonIndex !== -1) {
    const entryHost = entryDomain.substring(0, colonIndex);
    const entryPort = entryDomain.substring(colonIndex + 1);
    const hostMatches =
      urlHostname === entryHost ||
      (entryHost.includes(".") || entryHost === "localhost"
        ? urlHostname.endsWith(`.${entryHost}`)
        : false);
    return hostMatches && urlPort === entryPort;
  }
  // No port in entry — match hostname only. endsWith は TLD のみの過剰マッチを防ぐため、
  // 登録がドットを含むか "localhost" のときだけ使用する。
  if (urlHostname === entryDomain) return true;
  if (entryDomain.includes(".") || entryDomain === "localhost") {
    return urlHostname.endsWith(`.${entryDomain}`);
  }
  return false;
}

chrome.webRequest.onAuthRequired.addListener(
  (details, callback) => {
    let hostname: string;
    let port: string;
    try {
      const url = new URL(details.url);
      hostname = url.hostname;
      port = url.port;
    } catch (err) {
      if (callback) {
        callback({});
      }
      return;
    }

    chrome.storage.local.get("authEntries", (result) => {
      const entries: AuthEntry[] = result.authEntries ?? [];
      const match = entries.find((entry) => matchesDomain(hostname, port, entry.domain));

      if (match && callback) {
        callback({
          authCredentials: {
            username: match.username,
            password: match.password,
          },
        });
      } else if (callback) {
        callback({});
      }
    });
  },
  { urls: ["<all_urls>"] },
  ["asyncBlocking"]
);
