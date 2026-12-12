// voucher-parser.js — Zero-dependency local parser for Indian gift card / voucher SMS & emails

const KNOWN_VOUCHER_BRANDS = [
  'Amazon Pay', 'Amazon Shopping', 'Amazon',
  'Flipkart', 'Myntra', 'Ajio', 'Tata CLiQ', 'Tata Neu',
  'Swiggy Instamart', 'Swiggy', 'Zomato', 'Blinkit', 'Zepto', 'BigBasket',
  'Uber', 'Ola', 'MakeMyTrip', 'Cleartrip', 'EaseMyTrip', 'Yatra', 'Air India',
  'Nykaa', 'BookMyShow', 'PVR', 'INOX',
  'Croma', 'Reliance Digital', 'Vijay Sales', 'Apple',
  'Westside', 'Shoppers Stop', 'Lifestyle', 'Pantaloons', 'Max Fashion', 'Zudio', 'Marks & Spencer',
  'Bata', 'Skechers', 'Nike', 'Adidas', 'Puma', 'Decathlon',
  'Starbucks', 'Domino\'s', 'Dominos', 'KFC', 'Pizza Hut', 'McDonald\'s', 'Barbeque Nation',
  'Tanishq', 'Kalyan Jewellers', 'Malabar Gold',
  'Apollo Pharmacy', 'Pharmeasy', '1mg', 'Lenskart', 'IKEA', 'Urban Company',
  'Google Play', 'PhonePe', 'Paytm', 'JioMart', 'BPCL', 'HPCL', 'IndianOil'
];

const KNOWN_SOURCES = [
  'HDFC SmartBuy', 'SmartBuy', 'GyFTR', 'Reward Multiplier', 'Amex',
  'GrabDeals', 'Woohoo', 'Park+', 'Hubble', 'Magicpin', 'Maximise',
  'CRED', 'Paytm', 'PhonePe', 'Amazon', 'Flipkart', 'ICICI iShop', 'iShop'
];

const MONTH_MAP = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12
};

function toIsoDate(year, month, day) {
  const y = year < 100 ? 2000 + year : year;
  if (y < 2020 || y > 2050 || month < 1 || month > 12 || day < 1 || day > 31) return '';
  const dt = new Date(y, month - 1, day);
  if (dt.getFullYear() !== y || dt.getMonth() !== month - 1 || dt.getDate() !== day) return '';
  return `${y}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function parseDateSnippet(snippet) {
  if (!snippet) return '';
  const s = snippet.replace(/\b(\d{1,2})(st|nd|rd|th)\b/gi, '$1').trim();

  // YYYY-MM-DD or YYYY/MM/DD
  let m = s.match(/\b(20\d{2})[-\/.](\d{1,2})[-\/.](\d{1,2})\b/);
  if (m) return toIsoDate(Number(m[1]), Number(m[2]), Number(m[3]));

  // DD/MM/YYYY, DD-MM-YYYY, DD.MM.YY (Indian DMY order)
  m = s.match(/\b(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{2,4})\b/);
  if (m) {
    let d = Number(m[1]);
    let mo = Number(m[2]);
    const y = Number(m[3]);
    if (mo > 12 && d <= 12) [d, mo] = [mo, d];
    return toIsoDate(y, mo, d);
  }

  // DD Mon YYYY or DD-Mon-YY (e.g. 31 Dec 2026, 05-Mar-27)
  m = s.match(/\b(\d{1,2})[\s\-\/,]+([A-Za-z]{3,9})[\s\-\/,]+(\d{2,4})\b/);
  if (m) {
    const mo = MONTH_MAP[m[2].toLowerCase()];
    if (mo) return toIsoDate(Number(m[3]), mo, Number(m[1]));
  }

  // Mon DD, YYYY (e.g. Dec 31, 2026)
  m = s.match(/\b([A-Za-z]{3,9})[\s\-]+(\d{1,2})[\s,]+(\d{2,4})\b/);
  if (m) {
    const mo = MONTH_MAP[m[1].toLowerCase()];
    if (mo) return toIsoDate(Number(m[3]), mo, Number(m[2]));
  }

  return '';
}

function extractBrand(rawText) {
  const lower = rawText.toLowerCase();
  const sorted = [...KNOWN_VOUCHER_BRANDS].sort((a, b) => b.length - a.length);
  for (const brand of sorted) {
    const escaped = brand.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i');
    if (re.test(lower)) return brand;
  }

  // Fallback: "Your <Brand> Gift Card / Voucher"
  const fallback = rawText.match(
    /(?:your|received|enjoy|redeem|here(?:'s| is)\s+your)\s+([A-Z][A-Za-z0-9&'. ]{1,24}?)\s+(?:e-?gift|gift\s*card|e-?voucher|voucher|egv)\b/i
  );
  if (fallback) {
    const candidate = fallback[1].replace(/\b(new|free|instant|digital|brand)\b/gi, '').trim();
    if (candidate.length >= 2) return candidate;
  }
  return '';
}

function extractAmount(rawText) {
  const patterns = [
    /(?:₹|rs\.?|inr)\s*([0-9][0-9,]*(?:\.\d{1,2})?)/i,
    /(?:worth|value|amount|denomination|balance)\s*(?:of|is|:|-)?\s*(?:₹|rs\.?|inr)?\s*([0-9][0-9,]*(?:\.\d{1,2})?)/i,
    /([0-9][0-9,]*(?:\.\d{1,2})?)\s*(?:₹|rs\.?|inr)\b/i
  ];
  for (const re of patterns) {
    const m = rawText.match(re);
    if (m) {
      const val = parseFloat(m[1].replace(/,/g, ''));
      if (!Number.isNaN(val) && val > 0 && val <= 500000) return val;
    }
  }
  return null;
}

function extractPin(cleanText) {
  const m = cleanText.match(
    /\b(?:pin|passcode|voucher\s*pin|card\s*pin|security\s*code)\b\s*(?:is|no\.?|:|-|=)?\s*(\d{4,8})\b/i
  );
  return m ? m[1] : '';
}

function extractCode(cleanText, extractedPin) {
  // Strip noisy segments that can look like codes (URLs, Order/Ref IDs, Helplines)
  const sanitized = cleanText
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\b(?:order|txn|transaction|ref(?:erence)?|booking|invoice|ticket)\s*(?:id|no\.?|number)?\s*[:#=\-]?\s*[A-Z0-9\-]{4,24}/gi, ' ')
    .replace(/\b(?:call|helpline|support|toll[\s-]*free|customer\s*care|contact)\b[^\n.;]*/gi, ' ');

  // 1. Labeled 12-19 digit spaced or compact card number (Flipkart, Myntra, Woohoo, Croma)
  const spacedCardRe =
    /(?:voucher|gift\s*card|e-?gift|e-?voucher|egv|card|coupon|claim|promo|redemption)\s*(?:code|no\.?|number|id)?\s*(?:is|:|-|=)?\s*(\d{4}(?:[\s\-]\d{4}){2,3})\b/i;
  let m = sanitized.match(spacedCardRe);
  if (m) return m[1].replace(/\s+/g, '');

  // 2. Labeled alphanumeric voucher code (Amazon, GyFTR, Swiggy, Uber, etc.)
  const labeledCodeRe =
    /(?:(?:voucher|gift\s*card|e-?gift|e-?voucher|egv|card|coupon|claim|promo|redemption)\s*(?:code|no\.?|number|id)|code)\s*(?:is|:|-|=)?\s*([A-Z0-9][A-Z0-9\-]{5,24})\b/i;
  m = sanitized.match(labeledCodeRe);
  if (m) {
    const candidate = m[1].replace(/[-]+$/, '');
    if (candidate !== extractedPin && !/^(valid|expir|worth|number|voucher|active)$/i.test(candidate)) {
      return candidate;
    }
  }

  // 3. Unlabeled hyphenated code (e.g. ABCD-EF1234-GHIJ or XXXX-XXXX-XXXX)
  const hyphenMatches = sanitized.match(/\b[A-Z0-9]{3,6}(?:-[A-Z0-9]{3,8}){1,3}\b/g) || [];
  for (const cand of hyphenMatches) {
    if (/\d/.test(cand) && cand.length >= 8 && !/^\d{1,2}-\d{1,2}-\d{2,4}$/.test(cand) && !/^1800-/.test(cand)) {
      return cand;
    }
  }

  // 4. Unlabeled 16-digit gift card number (compact or spaced in 4s)
  m = sanitized.match(/\b(\d{4}\s\d{4}\s\d{4}\s\d{4}|\d{16})\b/);
  if (m) return m[1].replace(/\s+/g, '');

  // 5. Unlabeled uppercase alphanumeric token (8-20 chars containing both letters & digits)
  const tokens = sanitized.match(/\b[A-Z0-9]{8,20}\b/g) || [];
  for (const tok of tokens) {
    if (/[A-Z]/.test(tok) && /\d/.test(tok) && tok !== extractedPin) {
      return tok;
    }
  }

  return '';
}

function extractExpiry(rawText) {
  const labeled = rawText.match(
    /(?:valid\s*(?:till|upto|up\s*to|until|thru|through)|expir(?:y|es|ing)?(?:\s*on|\s*date)?|exp\.?(?:\s*date)?)\s*(?:is|on|:|-)?\s*([^\n.;,]{5,24})/i
  );
  if (labeled) {
    const parsed = parseDateSnippet(labeled[1]);
    if (parsed) return parsed;
  }
  return parseDateSnippet(rawText);
}

function extractSourceNote(rawText, detectedBrand) {
  for (const src of KNOWN_SOURCES) {
    if (detectedBrand && detectedBrand.toLowerCase().includes(src.toLowerCase())) continue;
    const escaped = src.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, 'i').test(rawText)) {
      return `From ${src}`;
    }
  }
  return '';
}

function parseVoucherText(rawText) {
  const text = String(rawText || '').trim();
  if (!text) return { brand: '', code: '', pin: '', total: null, expiry: '', notes: '' };

  const brand = extractBrand(text);
  const total = extractAmount(text);
  const pin = extractPin(text);
  const code = extractCode(text, pin);
  const expiry = extractExpiry(text);
  const notes = extractSourceNote(text, brand);

  return { brand, code, pin, total, expiry, notes };
}
// END OF VOUCHER PARSER
