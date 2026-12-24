/**
 * Donor Privacy & Aggregation Guard
 * Strips personal/donor identifiers from uploaded datasets and enforces small-bucket suppression.
 */

(function (global) {
  const PII_FIELD_REGEX =
    /^(donor_?id|donor_?name|full_?name|first_?name|last_?name|name|email|e_?mail|donor_?email|phone|mobile|contact_?no|telephone|address|street|pincode|postal_?code|zip|pan|aadhaar|aadhar|upi|bank_?account|account_?no|card_?no|ip_?address|ssn)$/i;

  const PII_SUBSTRING_REGEX =
    /(donor_?name|donor_?email|donor_?phone|email|phone|mobile|aadhaar|aadhar|pan_?no|upi_?id|street_?address)/i;

  function isSensitiveField(fieldName) {
    const clean = String(fieldName || "").trim();
    return PII_FIELD_REGEX.test(clean) || PII_SUBSTRING_REGEX.test(clean);
  }

  function sanitizeRecords(rows) {
    if (!Array.isArray(rows)) {
      return { sanitizedRows: [], strippedFields: [], totalRows: 0 };
    }

    const strippedSet = new Set();
    const sanitizedRows = rows.map((row) => {
      if (!row || typeof row !== "object") return {};
      const cleanRow = {};
      Object.keys(row).forEach((key) => {
        if (isSensitiveField(key)) {
          strippedSet.add(key);
        } else {
          cleanRow[key] = row[key];
        }
      });
      return cleanRow;
    });

    return {
      sanitizedRows,
      strippedFields: Array.from(strippedSet),
      totalRows: sanitizedRows.length
    };
  }

  /**
   * Suppresses geographic/cohort buckets with count < minBucket (default 5)
   * so small groups cannot reveal individual donor identity.
   */
  function aggregateGeoBuckets(rows, minBucket = 5) {
    const counts = new Map();
    rows.forEach((row) => {
      const region = String(row.country || row.state || row.city || row.donor_city || "").trim();
      if (!region) return;
      counts.set(region, (counts.get(region) || 0) + 1);
    });

    const safeBuckets = [];
    let suppressedTotal = 0;
    let suppressedGroupCount = 0;

    counts.forEach((count, region) => {
      if (count < minBucket) {
        suppressedTotal += count;
        suppressedGroupCount += 1;
      } else {
        safeBuckets.push({ region, count });
      }
    });

    if (suppressedTotal > 0) {
      safeBuckets.push({
        region: `Other Regions (Suppressed < ${minBucket})`,
        count: suppressedTotal,
        suppressedGroups: suppressedGroupCount
      });
    }

    return {
      safeBuckets,
      suppressedGroupCount,
      suppressedTotal
    };
  }

  global.CWSPrivacy = {
    isSensitiveField,
    sanitizeRecords,
    aggregateGeoBuckets
  };
})(window);
