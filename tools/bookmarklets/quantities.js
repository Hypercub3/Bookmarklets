const amount=String.raw`[+−-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?`;
const prices='(?:[$€£¥₹₩]|(?:USD|EUR|GBP|JPY|CAD|AUD|INR)\\b)\\s*'+amount+'|'+amount+'\\s*(?:USD|EUR|GBP|JPY|CAD|AUD|INR)\\b';
const units=amount+'\\s*(?:°[CF]|km/h|m/s|mph|kWh|MHz|kHz|GHz|Hz|[kmgt]i?b|kg|mg|lb|oz|km|mm|cm|mi|ft|in|yd|ml|ms|min|sec|hrs?|px|[gmlswv])(?:[²³]|\\b)';
const percentages=amount+'\\s*(?:%|percent\\b)';
