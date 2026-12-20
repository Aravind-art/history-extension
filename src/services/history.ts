import browser from "webextension-polyfill";
import type { HistoryVisit } from "../types";

interface GetHistoryOptions {
  startTime?: number;
  maxUrls?: number;
  concurrency?: number;
}

export async function getHistoryVisits({
  startTime = 0,
  maxUrls = 1000,
  concurrency = 8,
}: GetHistoryOptions = {}): Promise<HistoryVisit[]> {
  // Step 1: Retrieve unique URLs
  const items = await browser.history.search({
    text: "",
    startTime,
    maxResults: maxUrls,
  });

  const results: HistoryVisit[] = [];
  const batchSize = Math.max(1, Math.floor(concurrency));
  // Step 2: Process URLs with bounded concurrency
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);

    const batchResults = await Promise.all(
      batch.map(async (item) => {
        if (!item.url) return [];

        try {
          const visits = await browser.history.getVisits({
            url: item.url,
          });

          return visits
            .filter(
              (visit) =>
                typeof visit.visitTime === "number" &&
                visit.visitTime >= startTime
            )
            .map((visit): HistoryVisit => ({
              id: visit.visitId,
              url: item.url!,
              title: item.title || item.url!,
              visitTime: visit.visitTime!,
              transition: visit.transition,
            }));
        } catch (error) {
          console.warn(
            "Failed to retrieve visits:",
            item.url,
            error
          );

          return [];
        }
      })
    );

    results.push(...batchResults.flat());
  }

  // Step 3: Sort newest first
  return results.sort(
    (a, b) => b.visitTime - a.visitTime
  );
}